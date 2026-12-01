import { test, expect } from "@playwright/test";

import {
  API_URL,
  uniqueId,
  registerTestUser,
  loginAs,
  createOrganization,
  createProject,
} from "./helpers";

test.describe("WorkSphere project management E2E", () => {
  test("creates a project through the browser", async ({
    page,
    request,
  }) => {
    const user = await registerTestUser(request);

    await createOrganization(
      request,
      user.accessToken
    );

    await loginAs(page, user.email, user.password);

    await page.goto("/projects");

    await expect(
      page.getByRole("heading", {
        name: "Projects",
        exact: true,
      })
    ).toBeVisible();

    const projectName =
      `Browser Project ${uniqueId().slice(0, 8)}`;

    await page
      .getByRole("button", {
        name: "Create project",
        exact: true,
      })
      .first()
      .click();

    const dialog = page.getByRole("dialog", {
      name: "Create project",
    });

    await expect(dialog).toBeVisible();

    await dialog
      .getByLabel("Project name")
      .fill(projectName);

    await dialog
      .getByLabel("Description")
      .fill("Created through Playwright browser testing");

    await dialog
      .getByLabel("Project status")
      .click();

    await page
      .getByRole("option", {
        name: "ACTIVE",
        exact: true,
      })
      .click();

    await dialog
      .getByLabel("Start date")
      .fill("2026-12-01");

    await dialog
      .getByLabel("End date")
      .fill("2026-12-31");

    await dialog
      .getByRole("button", {
        name: "Create project",
        exact: true,
      })
      .click();

    await expect(dialog).toBeHidden();

    await expect(
      page.getByText(projectName, {
        exact: true,
      })
    ).toBeVisible();
  });

  test("rejects invalid project input", async ({
    page,
    request,
  }) => {
    const user = await registerTestUser(request);

    await createOrganization(
      request,
      user.accessToken
    );

    await loginAs(page, user.email, user.password);

    await page.goto("/projects");

    await page
      .getByRole("button", {
        name: "Create project",
        exact: true,
      })
      .first()
      .click();

    const dialog = page.getByRole("dialog", {
      name: "Create project",
    });

    await dialog
      .getByRole("button", {
        name: "Create project",
        exact: true,
      })
      .click();

    await expect(
      dialog.getByLabel("Project name")
    ).toHaveAttribute("aria-invalid", "true");

    await expect(
      dialog.locator("#project-name-error")
    ).toBeVisible();

    await expect(dialog).toBeVisible();
  });

  test("edits an existing project", async ({
    page,
    request,
  }) => {
    const user = await registerTestUser(request);

    const organization = await createOrganization(
      request,
      user.accessToken
    );

    const project = await createProject(
      request,
      user.accessToken,
      organization.id
    );

    await loginAs(page, user.email, user.password);

    await page.goto("/projects");

    await expect(
      page.getByText(project.name, {
        exact: true,
      })
    ).toBeVisible();

    await page
      .getByRole("button", {
        name: "Edit",
        exact: true,
      })
      .click();

    const dialog = page.getByRole("dialog", {
      name: "Edit project",
    });

    const updatedName =
      `Updated Project ${uniqueId().slice(0, 8)}`;

    await expect(
      dialog.getByLabel("Project name")
    ).toHaveValue(project.name);

    await dialog
      .getByLabel("Project name")
      .fill(updatedName);

    await dialog
      .getByLabel("Description")
      .fill("Updated through browser testing");

    await dialog
      .getByRole("button", {
        name: "Save changes",
        exact: true,
      })
      .click();

    await expect(dialog).toBeHidden();

    await expect(
      page.getByText(updatedName, {
        exact: true,
      })
    ).toBeVisible();

    const response = await request.get(
      `${API_URL}/organizations/${organization.id}/projects/${project.id}`,
      {
        headers: {
          Authorization: `Bearer ${user.accessToken}`,
        },
      }
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.data.name).toBe(updatedName);
  });

  test("searches and clears project filters", async ({
    page,
    request,
  }) => {
    const user = await registerTestUser(request);

    const organization = await createOrganization(
      request,
      user.accessToken
    );

    const firstProject = await createProject(
      request,
      user.accessToken,
      organization.id
    );

    const secondProject = await createProject(
      request,
      user.accessToken,
      organization.id
    );

    await loginAs(page, user.email, user.password);

    await page.goto("/projects");

    const first = page.getByText(
      firstProject.name,
      { exact: true }
    );

    const second = page.getByText(
      secondProject.name,
      { exact: true }
    );

    await expect(first).toBeVisible();
    await expect(second).toBeVisible();

    await page
      .getByLabel("Search projects")
      .fill(firstProject.name);

    await expect(first).toBeVisible();
    await expect(second).toHaveCount(0);

    await page
      .getByLabel("Search projects")
      .fill("nonexistent-project-123456");

    await expect(
      page.getByRole("heading", {
        name: "No matching projects",
      })
    ).toBeVisible();

    await page
      .getByRole("button", {
        name: "Clear filters",
      })
      .click();

    await expect(first).toBeVisible();
    await expect(second).toBeVisible();
  });

  test("filters projects by status", async ({
    page,
    request,
  }) => {
    const user = await registerTestUser(request);

    const organization = await createOrganization(
      request,
      user.accessToken
    );

    const activeProject = await createProject(
      request,
      user.accessToken,
      organization.id
    );

    const plannedProject = await createProject(
      request,
      user.accessToken,
      organization.id
    );

    const updateResponse = await request.patch(
      `${API_URL}/organizations/${organization.id}/projects/${plannedProject.id}`,
      {
        headers: {
          Authorization: `Bearer ${user.accessToken}`,
        },
        data: {
          status: "PLANNED",
        },
      }
    );

    expect(updateResponse.status()).toBe(200);

    await loginAs(page, user.email, user.password);

    await page.goto("/projects");

    const active = page.getByText(
      activeProject.name,
      { exact: true }
    );

    const planned = page.getByText(
      plannedProject.name,
      { exact: true }
    );

    await expect(active).toBeVisible();
    await expect(planned).toBeVisible();

    await page
      .getByLabel("Filter projects by status")
      .click();

    await page
      .getByRole("option", {
        name: "ACTIVE",
        exact: true,
      })
      .click();

    await expect(active).toBeVisible();
    await expect(planned).toHaveCount(0);

    await page
      .getByLabel("Filter projects by status")
      .click();

    await page
      .getByRole("option", {
        name: "PLANNED",
        exact: true,
      })
      .click();

    await expect(planned).toBeVisible();
    await expect(active).toHaveCount(0);
  });

  test("cancels a project without deleting its data", async ({
    page,
    request,
  }) => {
    const user = await registerTestUser(request);

    const organization = await createOrganization(
      request,
      user.accessToken
    );

    const project = await createProject(
      request,
      user.accessToken,
      organization.id
    );

    await loginAs(page, user.email, user.password);

    await page.goto("/projects");

    await expect(
      page.getByText(project.name, {
        exact: true,
      })
    ).toBeVisible();

    await page
      .getByRole("button", {
        name: "Cancel",
        exact: true,
      })
      .click();

    const dialog = page.getByRole("alertdialog", {
      name: "Cancel project?",
    });

    await expect(dialog).toBeVisible();

    await dialog
      .getByRole("button", {
        name: "Cancel project",
        exact: true,
      })
      .click();

    await expect(dialog).toBeHidden();

    await expect(
      page.getByText(project.name, {
        exact: true,
      })
    ).toBeVisible();

    await expect(
      page.getByRole("button", {
        name: "Cancel",
        exact: true,
      })
    ).toHaveCount(0);

    const response = await request.get(
      `${API_URL}/organizations/${organization.id}/projects/${project.id}`,
      {
        headers: {
          Authorization: `Bearer ${user.accessToken}`,
        },
      }
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.data.id).toBe(project.id);
    expect(body.data.status).toBe("CANCELLED");
  });

  test("preserves project data after browser reload", async ({
    page,
    request,
  }) => {
    const user = await registerTestUser(request);

    const organization = await createOrganization(
      request,
      user.accessToken
    );

    const project = await createProject(
      request,
      user.accessToken,
      organization.id
    );

    await loginAs(page, user.email, user.password);

    await page.goto("/projects");

    await expect(
      page.getByText(project.name, {
        exact: true,
      })
    ).toBeVisible();

    await page.reload();

    await expect(
      page.getByText(project.name, {
        exact: true,
      })
    ).toBeVisible();

    await expect(page).toHaveURL(/\/projects$/);
  });

  test("prevents cross-tenant project access", async ({
    page,
    request,
  }) => {
    const owner = await registerTestUser(request);

    const ownerOrganization = await createOrganization(
      request,
      owner.accessToken
    );

    const privateProject = await createProject(
      request,
      owner.accessToken,
      ownerOrganization.id
    );

    const outsider = await registerTestUser(request);

    const outsiderOrganization = await createOrganization(
      request,
      outsider.accessToken
    );

    const outsiderProject = await createProject(
      request,
      outsider.accessToken,
      outsiderOrganization.id
    );

    const headers = {
      Authorization: `Bearer ${outsider.accessToken}`,
    };

    const forbiddenResponse = await request.get(
      `${API_URL}/organizations/${ownerOrganization.id}/projects`,
      { headers }
    );

    expect(forbiddenResponse.status()).toBe(403);

    const forbiddenUpdate = await request.patch(
      `${API_URL}/organizations/${ownerOrganization.id}/projects/${privateProject.id}`,
      {
        headers,
        data: {
          name: "Unauthorized update",
        },
      }
    );

    expect(forbiddenUpdate.status()).toBe(403);

    const substitutedIdResponse = await request.get(
      `${API_URL}/organizations/${outsiderOrganization.id}/projects/${privateProject.id}`,
      { headers }
    );

    expect(substitutedIdResponse.status()).toBe(404);

    await loginAs(
      page,
      outsider.email,
      outsider.password
    );

    await page.goto("/projects");

    await expect(
      page.getByText(outsiderProject.name, {
        exact: true,
      })
    ).toBeVisible();

    await expect(
      page.getByText(privateProject.name, {
        exact: true,
      })
    ).toHaveCount(0);

    const ownerResponse = await request.get(
      `${API_URL}/organizations/${ownerOrganization.id}/projects/${privateProject.id}`,
      {
        headers: {
          Authorization: `Bearer ${owner.accessToken}`,
        },
      }
    );

    expect(ownerResponse.status()).toBe(200);

    const body = await ownerResponse.json();

    expect(body.data.name).toBe(privateProject.name);
  });
});