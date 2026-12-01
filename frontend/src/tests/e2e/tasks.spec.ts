
import { test, expect } from "@playwright/test";

import {
  uniqueId,
  taskURL,
  createTask,
  getTask,
  getTasks,
  setupTaskWorkspace,
  openTasksPage,
  getTaskCard,
} from "./helpers";

test.describe("WorkSphere task management E2E", () => {
  // Test 1: Create task through browser.

  test("creates a task through the browser", async ({
    page,
    request,
  }) => {
    const { user, organization, project } =
      await setupTaskWorkspace(request);

    await openTasksPage(
      page,
      user.email,
      user.password
    );

    const title =
      `Browser Task ${uniqueId().slice(0, 8)}`;

    const description =
      "Implement authentication and validation.";

    await page
      .getByRole("button", {
        name: "Create task",
        exact: true,
      })
      .click();

    const dialog = page.getByRole("dialog", {
      name: "Create task",
      exact: true,
    });

    await expect(dialog).toBeVisible();

    await dialog.getByLabel("Task title").fill(title);

    await dialog
      .getByLabel("Description", { exact: true })
      .fill(description);

    await dialog.getByLabel("Priority", {
      exact: true,
    }).click();

    await page.getByRole("option", {
      name: "HIGH",
      exact: true,
    }).click();

    await dialog.getByLabel("Due date").fill(
      "2027-01-15"
    );

    await dialog
      .getByRole("button", {
        name: "Create task",
        exact: true,
      })
      .click();

    await expect(dialog).toBeHidden();

    const column = page.getByRole("region", {
      name: "To do tasks",
      exact: true,
    });

    await expect(
      column.getByRole("heading", {
        name: title,
        exact: true,
      })
    ).toBeVisible();

    const card = getTaskCard(page, title);

    await expect(card).toContainText("High");
    await expect(card).toContainText("v1");
    await expect(card).toContainText("2027-01-15");

    const tasks = await getTasks(
      request,
      user.accessToken,
      organization.id,
      project.id
    );

    expect(tasks).toHaveLength(1);

    expect(tasks[0]).toMatchObject({
      title,
      description,
      status: "TODO",
      priority: "HIGH",
      version: 1,
    });

    expect(tasks[0].dueDate).toContain("2027-01-15");
  });

  // Test 2: Reject invalid task input.

  test("rejects invalid task input", async ({
    page,
    request,
  }) => {
    const { user, organization, project } =
      await setupTaskWorkspace(request);

    await openTasksPage(
      page,
      user.email,
      user.password
    );

    await page
      .getByRole("button", {
        name: "Create task",
        exact: true,
      })
      .click();

    const dialog = page.getByRole("dialog", {
      name: "Create task",
      exact: true,
    });

    const titleInput = dialog.getByLabel("Task title");

    await titleInput.fill("");

    await dialog
      .getByRole("button", {
        name: "Create task",
        exact: true,
      })
      .click();

    await expect(titleInput).toHaveAttribute(
      "aria-invalid",
      "true"
    );

    await expect(
      dialog.locator("#task-title-error")
    ).toBeVisible();

    await expect(dialog).toBeVisible();

    const tasks = await getTasks(
      request,
      user.accessToken,
      organization.id,
      project.id
    );

    expect(tasks).toHaveLength(0);
  });

  // Test 3: Edit an existing task.

  test("edits an existing task", async ({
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

    const card = getTaskCard(page, task.title);

    await card
      .getByRole("button", {
        name: "Edit",
        exact: true,
      })
      .click();

    const dialog = page.getByRole("dialog", {
      name: "Edit task",
      exact: true,
    });

    const titleInput = dialog.getByLabel("Task title");

    await expect(titleInput).toHaveValue(task.title);

    await expect(
      dialog.getByText(
        `Editing task version: ${task.version}`,
        { exact: true }
      )
    ).toBeVisible();

    const updatedTitle =
      `Updated Task ${uniqueId().slice(0, 8)}`;

    const updatedDescription =
      "Updated through the browser.";

    await titleInput.fill(updatedTitle);

    await dialog
      .getByLabel("Description", { exact: true })
      .fill(updatedDescription);

    await dialog
      .getByRole("button", {
        name: "Save changes",
        exact: true,
      })
      .click();

    await expect(dialog).toBeHidden();

    await expect(
      getTaskCard(page, updatedTitle)
    ).toContainText(`v${task.version + 1}`);

    await expect(
      page.getByRole("heading", {
        name: task.title,
        exact: true,
      })
    ).toHaveCount(0);

    const updatedTask = await getTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id
    );

    expect(updatedTask).toMatchObject({
      id: task.id,
      title: updatedTitle,
      description: updatedDescription,
      version: task.version + 1,
    });
  });

  // Test 4: Delete task.

  test("deletes a task after confirmation", async ({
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

    await page
      .getByRole("button", {
        name: `Delete ${task.title}`,
        exact: true,
      })
      .click();

    const dialog = page.getByRole("alertdialog", {
      name: "Delete task?",
    });

    await expect(dialog).toBeVisible();

    // First verify that cancelling preserves the task.

    await dialog
      .getByRole("button", {
        name: "Cancel",
        exact: true,
      })
      .click();

    await expect(dialog).toBeHidden();

    await expect(
      getTaskCard(page, task.title)
    ).toBeVisible();

    // Reopen and confirm deletion.

    await page
      .getByRole("button", {
        name: `Delete ${task.title}`,
        exact: true,
      })
      .click();

    await dialog
      .getByRole("button", {
        name: "Delete task",
        exact: true,
      })
      .click();

    await expect(dialog).toBeHidden();

    await expect(
      getTaskCard(page, task.title)
    ).toHaveCount(0);

    const response = await request.get(
      taskURL(
        organization.id,
        project.id,
        task.id
      ),
      {
        headers: {
          Authorization: `Bearer ${user.accessToken}`,
        },
      }
    );

    expect(response.status()).toBe(404);
  });

  // Test 5: Change task status.

  test("changes task status and increments its version", async ({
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

    const statusControl = page.getByRole("combobox", {
      name: `Change status of ${task.title}`,
      exact: true,
    });

    await statusControl.click();

    await page
      .getByRole("option", {
        name: "In progress",
        exact: true,
      })
      .click();

    await expect(statusControl).toContainText(
      "In progress"
    );

    await expect(
      getTaskCard(page, task.title)
    ).toContainText(`v${task.version + 1}`);

    const updatedTask = await getTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id
    );

    expect(updatedTask.status).toBe("IN_PROGRESS");

    expect(updatedTask.version).toBe(
      task.version + 1
    );
  });

  // Test 6: Kanban movement and completion.

  test("moves tasks between Kanban columns and updates progress", async ({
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

    const todoColumn = page.getByRole("region", {
      name: "To do tasks",
      exact: true,
    });

    await expect(
      todoColumn.getByRole("heading", {
        name: task.title,
        exact: true,
      })
    ).toBeVisible();

    const progress = page.getByRole("progressbar", {
      name: "Project task completion",
    });

    await expect(progress).toHaveAttribute(
      "aria-valuenow",
      "0"
    );

    const statusControl = page.getByRole("combobox", {
      name: `Change status of ${task.title}`,
      exact: true,
    });

    for (const status of [
      "In progress",
      "In review",
      "Completed",
    ]) {
      await statusControl.click();

      await page
        .getByRole("option", {
          name: status,
          exact: true,
        })
        .click();

      const targetColumn = page.getByRole("region", {
        name: `${status} tasks`,
        exact: true,
      });

      await expect(
        targetColumn.getByRole("heading", {
          name: task.title,
          exact: true,
        })
      ).toBeVisible();

      await expect(statusControl).toBeEnabled();
    }

    await expect(
      todoColumn.getByRole("heading", {
        name: task.title,
        exact: true,
      })
    ).toHaveCount(0);

    await expect(progress).toHaveAttribute(
      "aria-valuenow",
      "100"
    );

    const completedTask = await getTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id
    );

    expect(completedTask.status).toBe("COMPLETED");

    expect(completedTask.version).toBe(
      task.version + 3
    );

    expect(completedTask.completedAt).toBeTruthy();
  });

  // Test 7: Change priority.

  test("changes task priority", async ({
    page,
    request,
  }) => {
    const { user, organization, project } =
      await setupTaskWorkspace(request);

    const task = await createTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      { priority: "LOW" }
    );

    await openTasksPage(
      page,
      user.email,
      user.password
    );

    const card = getTaskCard(page, task.title);

    await expect(card).toContainText("Low");

    await card
      .getByRole("button", {
        name: "Edit",
        exact: true,
      })
      .click();

    const dialog = page.getByRole("dialog", {
      name: "Edit task",
      exact: true,
    });

    await dialog
      .getByLabel("Priority", { exact: true })
      .click();

    await page
      .getByRole("option", {
        name: "URGENT",
        exact: true,
      })
      .click();

    await dialog
      .getByRole("button", {
        name: "Save changes",
        exact: true,
      })
      .click();

    await expect(dialog).toBeHidden();

    await expect(card).toContainText("Urgent");

    const updatedTask = await getTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id
    );

    expect(updatedTask.priority).toBe("URGENT");

    expect(updatedTask.version).toBe(
      task.version + 1
    );
  });

  // Test 8: Assign task to a member.

  test("assigns a task to an organization member", async ({
    page,
    request,
  }) => {
    const {
      user,
      organization,
      project,
      membership,
    } = await setupTaskWorkspace(request);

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

    const card = getTaskCard(page, task.title);

    await expect(
      card.getByText("Unassigned", { exact: true })
    ).toBeVisible();

    await card
      .getByRole("button", {
        name: "Edit",
        exact: true,
      })
      .click();

    const dialog = page.getByRole("dialog", {
      name: "Edit task",
      exact: true,
    });

    await dialog.getByLabel("Assign to").click();

    await page
      .getByRole("option")
      .filter({ hasText: user.name })
      .filter({ hasText: "OWNER" })
      .click();

    await dialog
      .getByRole("button", {
        name: "Save changes",
        exact: true,
      })
      .click();

    await expect(dialog).toBeHidden();

    await expect(
      card.getByText(user.name, { exact: true })
    ).toBeVisible();

    const assignedTask = await getTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id
    );

    expect(assignedTask.assigneeId).toBe(
      membership.id
    );

    expect(assignedTask.version).toBe(
      task.version + 1
    );
  });

  // Test 9: Search tasks.

  test("searches tasks by title and description", async ({
    page,
    request,
  }) => {
    const { user, organization, project } =
      await setupTaskWorkspace(request);

    const firstTask = await createTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      {
        title: "Authentication Module",
        description: "Implement JWT security",
      }
    );

    const secondTask = await createTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      {
        title: "Analytics Dashboard",
        description: "Build reporting charts",
      }
    );

    await openTasksPage(
      page,
      user.email,
      user.password
    );

    const firstCard = getTaskCard(page, firstTask.title);
    const secondCard = getTaskCard(page, secondTask.title);

    await expect(firstCard).toBeVisible();
    await expect(secondCard).toBeVisible();

    const search = page.getByLabel("Search tasks");

    await search.fill("Authentication");

    await expect(firstCard).toBeVisible();
    await expect(secondCard).toHaveCount(0);

    await search.fill("reporting charts");

    await expect(secondCard).toBeVisible();
    await expect(firstCard).toHaveCount(0);

    await search.fill("nonexistent-task-123456");

    await expect(
      page.getByText(
        "No tasks match your filters.",
        { exact: true }
      )
    ).toBeVisible();

    await page
      .getByRole("button", {
        name: "Clear filters",
        exact: true,
      })
      .click();

    await expect(search).toHaveValue("");

    await expect(firstCard).toBeVisible();
    await expect(secondCard).toBeVisible();
  });

  // Test 10: Filter by priority.

  test("filters tasks by priority", async ({
    page,
    request,
  }) => {
    const { user, organization, project } =
      await setupTaskWorkspace(request);

    const urgentTask = await createTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      { priority: "URGENT" }
    );

    const lowTask = await createTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      { priority: "LOW" }
    );

    await openTasksPage(
      page,
      user.email,
      user.password
    );

    const urgentCard = getTaskCard(
      page,
      urgentTask.title
    );

    const lowCard = getTaskCard(
      page,
      lowTask.title
    );

    const filter = page.getByLabel(
      "Filter by priority"
    );

    await filter.click();

    await page
      .getByRole("option", {
        name: "URGENT",
        exact: true,
      })
      .click();

    await expect(urgentCard).toBeVisible();
    await expect(lowCard).toHaveCount(0);

    await filter.click();

    await page
      .getByRole("option", {
        name: "LOW",
        exact: true,
      })
      .click();

    await expect(lowCard).toBeVisible();
    await expect(urgentCard).toHaveCount(0);

    await filter.click();

    await page
      .getByRole("option", {
        name: "All priorities",
        exact: true,
      })
      .click();

    await expect(lowCard).toBeVisible();
    await expect(urgentCard).toBeVisible();
  });

  // Test 11: Filter by assignment.

  test("filters assigned and unassigned tasks", async ({
    page,
    request,
  }) => {
    const {
      user,
      organization,
      project,
      membership,
    } = await setupTaskWorkspace(request);

    const assignedTask = await createTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      {
        title: "My Assigned Task",
        assigneeId: membership.id,
      }
    );

    const unassignedTask = await createTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      {
        title: "Unassigned Workspace Task",
      }
    );

    await openTasksPage(
      page,
      user.email,
      user.password
    );

    const assignedCard = getTaskCard(
      page,
      assignedTask.title
    );

    const unassignedCard = getTaskCard(
      page,
      unassignedTask.title
    );

    const filter = page.getByLabel(
      "Filter by assignment"
    );

    await expect(assignedCard).toBeVisible();
    await expect(unassignedCard).toBeVisible();

    await filter.click();

    await page
      .getByRole("option", {
        name: "My tasks",
        exact: true,
      })
      .click();

    await expect(assignedCard).toBeVisible();
    await expect(unassignedCard).toHaveCount(0);

    await expect(
      page.getByText("My task progress", {
        exact: true,
      })
    ).toBeVisible();

    await filter.click();

    await page
      .getByRole("option", {
        name: "Unassigned",
        exact: true,
      })
      .click();

    await expect(unassignedCard).toBeVisible();
    await expect(assignedCard).toHaveCount(0);

    await filter.click();

    await page
      .getByRole("option", {
        name: "All tasks",
        exact: true,
      })
      .click();

    await expect(assignedCard).toBeVisible();
    await expect(unassignedCard).toBeVisible();
  });

  // Test 12: Persistence after reload.

  test("preserves task data after browser reload", async ({
    page,
    request,
  }) => {
    const {
      user,
      organization,
      project,
      membership,
    } = await setupTaskWorkspace(request);

    const task = await createTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      {
        status: "IN_REVIEW",
        priority: "HIGH",
        assigneeId: membership.id,
        dueDate: "2027-01-15",
      }
    );

    await openTasksPage(
      page,
      user.email,
      user.password
    );

    const card = getTaskCard(page, task.title);

    await expect(card).toBeVisible();

    await page.reload();

    await expect(page).toHaveURL(/\/tasks$/);

    const reviewColumn = page.getByRole("region", {
      name: "In review tasks",
      exact: true,
    });

    await expect(
      reviewColumn.getByRole("heading", {
        name: task.title,
        exact: true,
      })
    ).toBeVisible();

    await expect(card).toContainText("High");

    await expect(card).toContainText(user.name);

    await expect(card).toContainText("2027-01-15");

    await expect(card).toContainText(
      `v${task.version}`
    );

    const persistedTask = await getTask(
      request,
      user.accessToken,
      organization.id,
      project.id,
      task.id
    );

    expect(persistedTask).toMatchObject({
      id: task.id,
      title: task.title,
      status: "IN_REVIEW",
      priority: "HIGH",
      assigneeId: membership.id,
      version: task.version,
    });
  });
});
