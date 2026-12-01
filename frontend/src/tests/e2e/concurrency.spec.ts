import { test, expect } from "@playwright/test";

import {
  createTask,
  getTask,
  getTaskCard,
  setupTaskWorkspace,
  openTasksPage,
} from "./helpers";

import {
  createRoleUser,
  patchTask,
} from "./security-helpers";

test.describe("WorkSphere concurrency E2E", () => {
  // Test 1: Reject stale task versions.

  test("rejects stale task versions with HTTP 409", async ({
    request,
  }) => {
    const { user, organization, project } =
      await setupTaskWorkspace(request);

    const task = await createTask(
      request,
      user.accessToken,
      organization.id,
      project.id
    );

    const firstUpdate = await patchTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id,
      {
        status: "IN_PROGRESS",
        version: task.version,
      }
    );

    expect(firstUpdate.status()).toBe(200);

    const staleUpdate = await patchTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id,
      {
        status: "COMPLETED",
        version: task.version,
      }
    );

    expect(staleUpdate.status()).toBe(409);

    const body = await staleUpdate.json();

    expect(body.success).toBe(false);

    expect(body.message).toBe(
      "Task was modified. Refresh and try again."
    );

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

  // Test 2: Two users update the same task.

  test("allows exactly one simultaneous task update", async ({
    request,
  }) => {
    const { user, organization, project } =
      await setupTaskWorkspace(request);

    const manager = await createRoleUser(
      request,
      organization.id,
      "MANAGER"
    );

    const task = await createTask(
      request,
      user.accessToken,
      organization.id,
      project.id
    );

    const responses = await Promise.all([
      patchTask(
        request,
        user.accessToken,
        organization.id,
        project.id,
        task.id,
        {
          status: "IN_PROGRESS",
          version: task.version,
        }
      ),

      patchTask(
        request,
        manager.accessToken,
        organization.id,
        project.id,
        task.id,
        {
          status: "COMPLETED",
          version: task.version,
        }
      ),
    ]);

    const statuses = responses
      .map((response) => response.status())
      .sort((a, b) => a - b);

    expect(statuses).toEqual([200, 409]);

    const winner = responses.find(
      (response) => response.status() === 200
    );

    if (!winner) {
      throw new Error(
        "Expected one successful update."
      );
    }

    const winnerBody = await winner.json();

    const finalTask = await getTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id
    );

    expect(finalTask.status).toBe(
      winnerBody.data.status
    );

    expect(finalTask.version).toBe(
      task.version + 1
    );
  });

  // Test 3: Frontend displays a conflict warning.

  test("displays a conflict warning for stale browser edits", async ({
    page,
    request,
  }) => {
    const { user, organization, project } =
      await setupTaskWorkspace(request);

    const task = await createTask(
      request,
      user.accessToken,
      organization.id,
      project.id
    );

    await openTasksPage(
      page,
      user.email,
      user.password
    );

    await getTaskCard(page, task.title)
      .getByRole("button", {
        name: "Edit",
        exact: true,
      })
      .click();

    const dialog = page.getByRole("dialog", {
      name: "Edit task",
      exact: true,
    });

    await expect(
      dialog.getByText(
        `Editing task version: ${task.version}`,
        { exact: true }
      )
    ).toBeVisible();

    const externalUpdate = await patchTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id,
      {
        description: "Updated by another session",
        version: task.version,
      }
    );

    expect(externalUpdate.status()).toBe(200);

    await dialog
      .getByLabel("Description", { exact: true })
      .fill("Stale browser description");

    const saveButton = dialog.getByRole(
      "button",
      {
        name: "Save changes",
        exact: true,
      }
    );

    await saveButton.click();

    await expect(
      dialog.getByText(
        "This task has changed since you opened it.",
        { exact: false }
      )
    ).toBeVisible();

    await expect(saveButton).toBeDisabled();

    await expect(dialog).toBeVisible();

    const finalTask = await getTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id
    );

    expect(finalTask.description).toBe(
      "Updated by another session"
    );

    expect(finalTask.version).toBe(
      task.version + 1
    );
  });

  // Test 4: Recover after a stale update.

  test("allows a fresh edit after a rejected stale update", async ({
    request,
  }) => {
    const { user, organization, project } =
      await setupTaskWorkspace(request);

    const task = await createTask(
      request,
      user.accessToken,
      organization.id,
      project.id
    );

    const firstUpdate = await patchTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id,
      {
        title: "First successful update",
        version: task.version,
      }
    );

    expect(firstUpdate.status()).toBe(200);

    const rejectedUpdate = await patchTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id,
      {
        title: "Stale update",
        version: task.version,
      }
    );

    expect(rejectedUpdate.status()).toBe(409);

    const latestTask = await getTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id
    );

    expect(latestTask.title).toBe(
      "First successful update"
    );

    const freshUpdate = await patchTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id,
      {
        title: "Fresh successful update",
        version: latestTask.version,
      }
    );

    expect(freshUpdate.status()).toBe(200);

    const finalTask = await getTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id
    );

    expect(finalTask.title).toBe(
      "Fresh successful update"
    );

    expect(finalTask.version).toBe(
      task.version + 2
    );
  });
});