import { test, expect } from "@playwright/test";

import {
  API_URL,
  createTask,
  getTask,
  getTasks,
  taskURL,
  setupTaskWorkspace,
  registerTestUser,
} from "./helpers";

import {
  createRoleUser,
  patchTask,
} from "./security-helpers";

test.describe("WorkSphere RBAC E2E", () => {
  // Test 1: Manager permissions.

  test("allows managers to create update and delete tasks", async ({
    request,
  }) => {
    const { organization, project, user } =
      await setupTaskWorkspace(request);

    const manager = await createRoleUser(
      request,
      organization.id,
      "MANAGER"
    );

    const task = await createTask(
      request,
      manager.accessToken,
      organization.id,
      project.id
    );

    const update = await patchTask(
      request,
      manager.accessToken,
      organization.id,
      project.id,
      task.id,
      {
        title: "Manager updated task",
        priority: "HIGH",
        version: task.version,
      }
    );

    expect(update.status()).toBe(200);

    const updatedTask = await getTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id
    );

    expect(updatedTask.title).toBe(
      "Manager updated task"
    );

    expect(updatedTask.priority).toBe("HIGH");

    const deletion = await request.delete(
      taskURL(
        organization.id,
        project.id,
        task.id
      ),
      {
        headers: {
          Authorization:
            `Bearer ${manager.accessToken}`,
        },
      }
    );

    expect(deletion.status()).toBe(200);

    const tasks = await getTasks(
      request,
      user.accessToken,
      organization.id,
      project.id
    );

    expect(tasks).toHaveLength(0);
  });

  // Test 2: Assigned member status update.

  test("allows members to update their assigned task status", async ({
    request,
  }) => {
    const { user, organization, project } =
      await setupTaskWorkspace(request);

    const member = await createRoleUser(
      request,
      organization.id,
      "MEMBER"
    );

    const task = await createTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      {
        assigneeId: member.membership.id,
      }
    );

    const update = await patchTask(
      request,
      member.accessToken,
      organization.id,
      project.id,
      task.id,
      {
        status: "IN_PROGRESS",
        version: task.version,
      }
    );

    expect(update.status()).toBe(200);

    const finalTask = await getTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id
    );

    expect(finalTask.status).toBe("IN_PROGRESS");

    expect(finalTask.version).toBe(
      task.version + 1
    );
  });

  // Test 3: Unassigned task restriction.

  test("prevents members from updating unassigned tasks", async ({
    request,
  }) => {
    const { user, organization, project } =
      await setupTaskWorkspace(request);

    const member = await createRoleUser(
      request,
      organization.id,
      "MEMBER"
    );

    const task = await createTask(
      request,
      user.accessToken,
      organization.id,
      project.id
    );

    const update = await patchTask(
      request,
      member.accessToken,
      organization.id,
      project.id,
      task.id,
      {
        status: "COMPLETED",
        version: task.version,
      }
    );

    expect(update.status()).toBe(403);

    const finalTask = await getTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id
    );

    expect(finalTask.status).toBe(task.status);

    expect(finalTask.version).toBe(task.version);
  });

  // Test 4: Restricted member fields.

  test("prevents members from editing restricted task fields", async ({
    request,
  }) => {
    const { user, organization, project } =
      await setupTaskWorkspace(request);

    const member = await createRoleUser(
      request,
      organization.id,
      "MEMBER"
    );

    const task = await createTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      {
        assigneeId: member.membership.id,
      }
    );

    for (const changes of [
      { title: "Unauthorized title" },
      { priority: "URGENT" },
      { description: "Unauthorized description" },
      { assigneeId: null },
      {
        status: "COMPLETED",
        title: "Unauthorized mixed update",
      },
    ]) {
      const response = await patchTask(
        request,
        member.accessToken,
        organization.id,
        project.id,
        task.id,
        {
          ...changes,
          version: task.version,
        }
      );

      expect(response.status()).toBe(403);
    }

    const finalTask = await getTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id
    );

    expect(finalTask).toMatchObject({
      title: task.title,
      description: task.description,
      priority: task.priority,
      assigneeId: task.assigneeId,
      status: task.status,
      version: task.version,
    });
  });

  // Test 5: Auditor read-only access.

  test("enforces auditor read-only permissions", async ({
    request,
  }) => {
    const { user, organization, project } =
      await setupTaskWorkspace(request);

    const auditor = await createRoleUser(
      request,
      organization.id,
      "AUDITOR"
    );

    const task = await createTask(
      request,
      user.accessToken,
      organization.id,
      project.id
    );

    const tasks = await getTasks(
      request,
      auditor.accessToken,
      organization.id,
      project.id
    );

    expect(tasks).toHaveLength(1);

    expect(tasks[0].id).toBe(task.id);

    const headers = {
      Authorization:
        `Bearer ${auditor.accessToken}`,
    };

    const createResponse = await request.post(
      taskURL(organization.id, project.id),
      {
        headers,
        data: {
          title: "Unauthorized auditor task",
        },
      }
    );

    expect(createResponse.status()).toBe(403);

    const updateResponse = await patchTask(
      request,
      auditor.accessToken,
      organization.id,
      project.id,
      task.id,
      {
        status: "COMPLETED",
        version: task.version,
      }
    );

    expect(updateResponse.status()).toBe(403);

    const deleteResponse = await request.delete(
      taskURL(
        organization.id,
        project.id,
        task.id
      ),
      { headers }
    );

    expect(deleteResponse.status()).toBe(403);

    const finalTask = await getTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id
    );

    expect(finalTask.version).toBe(task.version);

    expect(finalTask.status).toBe(task.status);
  });

  // Test 6: Cross-tenant reads.

  test("prevents cross-tenant task access", async ({
    request,
  }) => {
    const first = await setupTaskWorkspace(request);

    const second = await setupTaskWorkspace(request);

    const task = await createTask(
      request,
      first.user.accessToken,
      first.organization.id,
      first.project.id
    );

    const headers = {
      Authorization:
        `Bearer ${second.user.accessToken}`,
    };

    const directAccess = await request.get(
      taskURL(
        first.organization.id,
        first.project.id,
        task.id
      ),
      { headers }
    );

    expect(directAccess.status()).toBe(403);

    const listAccess = await request.get(
      taskURL(
        first.organization.id,
        first.project.id
      ),
      { headers }
    );

    expect(listAccess.status()).toBe(403);

    const substitutedTask = await request.get(
      taskURL(
        second.organization.id,
        second.project.id,
        task.id
      ),
      { headers }
    );

    expect(substitutedTask.status()).toBe(404);

    const substitutedProject = await request.get(
      taskURL(
        second.organization.id,
        first.project.id
      ),
      { headers }
    );

    expect(substitutedProject.status()).toBe(404);
  });

  // Test 7: Cross-tenant modification.

  test("prevents cross-tenant task modifications and assignments", async ({
    request,
  }) => {
    const first = await setupTaskWorkspace(request);

    const second = await setupTaskWorkspace(request);

    const task = await createTask(
      request,
      first.user.accessToken,
      first.organization.id,
      first.project.id
    );

    const unauthorizedUpdate = await patchTask(
      request,
      second.user.accessToken,
      first.organization.id,
      first.project.id,
      task.id,
      {
        title: "Cross-tenant overwrite",
        version: task.version,
      }
    );

    expect(unauthorizedUpdate.status()).toBe(403);

    const invalidAssignment = await patchTask(
      request,
      first.user.accessToken,
      first.organization.id,
      first.project.id,
      task.id,
      {
        assigneeId: second.membership.id,
        version: task.version,
      }
    );

    expect(invalidAssignment.status()).toBe(400);

    const finalTask = await getTask(
      request,
      first.user.accessToken,
      first.organization.id,
      first.project.id,
      task.id
    );

    expect(finalTask.title).toBe(task.title);

    expect(finalTask.assigneeId).toBe(
      task.assigneeId
    );

    expect(finalTask.version).toBe(task.version);
  });

  // Test 8: Unauthorized deletion.

  test("rejects unauthorized task deletion", async ({
    request,
  }) => {
    const { user, organization, project } =
      await setupTaskWorkspace(request);

    const member = await createRoleUser(
      request,
      organization.id,
      "MEMBER"
    );

    const outsider = await registerTestUser(request);

    const task = await createTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      {
        assigneeId: member.membership.id,
      }
    );

    const url = taskURL(
      organization.id,
      project.id,
      task.id
    );

    for (const accessToken of [
      member.accessToken,
      outsider.accessToken,
    ]) {
      const response = await request.delete(
        url,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      expect(response.status()).toBe(403);
    }

    const unauthenticated = await request.delete(url);

    expect(unauthenticated.status()).toBe(401);

    const finalTask = await getTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id
    );

    expect(finalTask.id).toBe(task.id);
  });

  // Test 9: Member creation restriction.

  test("prevents members from creating tasks", async ({
    request,
  }) => {
    const { user, organization, project } =
      await setupTaskWorkspace(request);

    const member = await createRoleUser(
      request,
      organization.id,
      "MEMBER"
    );

    const response = await request.post(
      taskURL(organization.id, project.id),
      {
        headers: {
          Authorization:
            `Bearer ${member.accessToken}`,
        },
        data: {
          title: "Unauthorized member task",
        },
      }
    );

    expect(response.status()).toBe(403);

    const tasks = await getTasks(
      request,
      user.accessToken,
      organization.id,
      project.id
    );

    expect(tasks).toHaveLength(0);
  });

  // Test 10: Owner-only organization updates.

  test("prevents managers and members from editing organizations", async ({
    request,
  }) => {
    const { user, organization } =
      await setupTaskWorkspace(request);

    const manager = await createRoleUser(
      request,
      organization.id,
      "MANAGER"
    );

    const member = await createRoleUser(
      request,
      organization.id,
      "MEMBER"
    );

    for (const accessToken of [
      manager.accessToken,
      member.accessToken,
    ]) {
      const response = await request.patch(
        `${API_URL}/organizations/${organization.id}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          data: {
            name: "Unauthorized organization update",
          },
        }
      );

      expect(response.status()).toBe(403);
    }

    const response = await request.get(
      `${API_URL}/organizations/${organization.id}`,
      {
        headers: {
          Authorization: `Bearer ${user.accessToken}`,
        },
      }
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.data.name).toBe(
      organization.name
    );
  });
});