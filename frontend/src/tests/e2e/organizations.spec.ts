
import { test, expect } from "@playwright/test";

import {
  API_URL,
  uniqueId,
  registerTestUser,
  loginAs,
  createOrganization,
  createProject,
} from "./helpers";

test.describe("WorkSphere organization management E2E", () => {
  // Test 1: Create organization through browser

  test("creates an organization through the browser", async ({
    page,
    request,
  }) => {
    const user = await registerTestUser(request);

    await loginAs(page, user.email, user.password);

    await page.goto("/organizations");

    await expect(
      page.getByRole("heading", {
        name: "Organizations",
        exact: true,
      })
    ).toBeVisible();

    const id = uniqueId();

    const name = `Browser Organization ${id.slice(0, 8)}`;
    const slug = `browser-org-${id}`;

    await page
      .getByRole("button", {
        name: "Create organization",
        exact: true,
      })
      .first()
      .click();

    const dialog = page.getByRole("dialog", {
      name: "Create organization",
    });

    await expect(dialog).toBeVisible();

    await dialog.getByLabel("Organization name").fill(name);

    await dialog.getByLabel("Organization slug").fill(slug);

    await dialog
      .getByRole("button", {
        name: "Create organization",
        exact: true,
      })
      .click();

    await expect(dialog).toBeHidden();

    await expect(
      page.getByText(`Workspace: ${slug}`, { exact: true })
    ).toBeVisible();

    await expect(
      page.getByRole("button", {
        name: "Active workspace",
        exact: true,
      })
    ).toBeDisabled();

    const response = await request.get(
      `${API_URL}/organizations`,
      {
        headers: {
          Authorization: `Bearer ${user.accessToken}`,
        },
      }
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          role: "OWNER",
          organization: expect.objectContaining({
            name,
            slug,
          }),
        }),
      ])
    );
  });

  // Test 2: Invalid organization input

  test("rejects invalid organization input", async ({
    page,
    request,
  }) => {
    const user = await registerTestUser(request);

    await loginAs(page, user.email, user.password);

    await page.goto("/organizations");

    await page
      .getByRole("button", {
        name: "Create organization",
        exact: true,
      })
      .first()
      .click();

    const dialog = page.getByRole("dialog", {
      name: "Create organization",
    });

    const nameInput = dialog.getByLabel("Organization name");

    const slugInput = dialog.getByLabel("Organization slug");

    await nameInput.fill("A");

    await slugInput.fill("Invalid Slug!");

    await dialog
      .getByRole("button", {
        name: "Create organization",
        exact: true,
      })
      .click();

    await expect(nameInput).toHaveAttribute(
      "aria-invalid",
      "true"
    );

    await expect(slugInput).toHaveAttribute(
      "aria-invalid",
      "true"
    );

    await expect(
      dialog.locator("#organization-name-error")
    ).toBeVisible();

    await expect(
      dialog.locator("#organization-slug-error")
    ).toBeVisible();

    await expect(dialog).toBeVisible();

    const response = await request.get(
      `${API_URL}/organizations`,
      {
        headers: {
          Authorization: `Bearer ${user.accessToken}`,
        },
      }
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.data).toHaveLength(0);
  });

  // Test 3: Duplicate organization slug

  test("rejects duplicate organization slugs safely", async ({
    page,
    request,
  }) => {
    const user = await registerTestUser(request);

    const organization = await createOrganization(
      request,
      user.accessToken
    );

    await loginAs(page, user.email, user.password);

    await page.goto("/organizations");

    await page
      .getByRole("button", {
        name: "Create organization",
        exact: true,
      })
      .first()
      .click();

    const dialog = page.getByRole("dialog", {
      name: "Create organization",
    });

    await dialog
      .getByLabel("Organization name")
      .fill("Duplicate Organization");

    await dialog
      .getByLabel("Organization slug")
      .fill(organization.slug);

    const conflictResponse = page.waitForResponse(
      (response) =>
        response.url() === `${API_URL}/organizations` &&
        response.request().method() === "POST"
    );

    await dialog
      .getByRole("button", {
        name: "Create organization",
        exact: true,
      })
      .click();

    const response = await conflictResponse;

    expect(response.status()).toBe(409);

    await expect(
      dialog.getByRole("alert")
    ).toHaveText(
      "A conflict occurred. Refresh the data and try again."
    );

    await expect(dialog).toBeVisible();

    const listResponse = await request.get(
      `${API_URL}/organizations`,
      {
        headers: {
          Authorization: `Bearer ${user.accessToken}`,
        },
      }
    );

    expect(listResponse.status()).toBe(200);

    const body = await listResponse.json();

    expect(body.data).toHaveLength(1);
  });

  // Test 4: Edit organization

  test("edits an existing organization", async ({
    page,
    request,
  }) => {
    const user = await registerTestUser(request);

    const organization = await createOrganization(
      request,
      user.accessToken
    );

    await loginAs(page, user.email, user.password);

    await page.goto("/organizations");

    await expect(
      page.getByText(
        `Workspace: ${organization.slug}`,
        { exact: true }
      )
    ).toBeVisible();

    await page
      .getByRole("button", {
        name: "Edit",
        exact: true,
      })
      .click();

    const dialog = page.getByRole("dialog", {
      name: "Edit organization",
    });

    const nameInput = dialog.getByLabel("Organization name");

    const slugInput = dialog.getByLabel("Organization slug");

    await expect(nameInput).toHaveValue(organization.name);

    await expect(slugInput).toHaveValue(organization.slug);

    await expect(slugInput).toHaveAttribute("readonly", "");

    const updatedName =
      `Updated Organization ${uniqueId().slice(0, 8)}`;

    await nameInput.fill(updatedName);

    await dialog
      .getByRole("button", {
        name: "Save changes",
        exact: true,
      })
      .click();

    await expect(dialog).toBeHidden();

    await expect(
      page.getByRole("combobox", {
        name: "Select organization",
      })
    ).toContainText(updatedName);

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

    expect(body.data.name).toBe(updatedName);

    expect(body.data.slug).toBe(organization.slug);
  });

  // Test 5: View organization members

  test("displays organization members and owner role", async ({
    page,
    request,
  }) => {
    const user = await registerTestUser(request);

    await createOrganization(
      request,
      user.accessToken
    );

    await loginAs(page, user.email, user.password);

    await page.goto("/organizations");

    await page
      .getByRole("button", {
        name: "Members",
        exact: true,
      })
      .click();

    const dialog = page.getByRole("dialog", {
      name: "Organization members",
    });

    await expect(dialog).toBeVisible();

    await expect(
      dialog.getByText("Total members: 1", {
        exact: true,
      })
    ).toBeVisible();

    const memberRow = dialog
      .getByRole("row")
      .filter({ hasText: user.email });

    await expect(memberRow).toBeVisible();

    await expect(memberRow).toContainText(user.name);

    await expect(memberRow).toContainText("OWNER");

    await expect(
      dialog.getByRole("columnheader", {
        name: "Member",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      dialog.getByRole("columnheader", {
        name: "Role",
        exact: true,
      })
    ).toBeVisible();
  });

  // Test 6: Switch organizations

  test("switches workspaces and isolates project data", async ({
    page,
    request,
  }) => {
    const user = await registerTestUser(request);

    const firstOrganization = await createOrganization(
      request,
      user.accessToken
    );

    const secondOrganization = await createOrganization(
      request,
      user.accessToken
    );

    const firstProject = await createProject(
      request,
      user.accessToken,
      firstOrganization.id
    );

    const secondProject = await createProject(
      request,
      user.accessToken,
      secondOrganization.id
    );

    await loginAs(page, user.email, user.password);

    await page.goto("/organizations");

    const switcher = page.getByRole("combobox", {
      name: "Select organization",
    });

    await expect(switcher).toBeVisible();

    await switcher.click();

    await page
      .getByRole("option", {
        name: firstOrganization.name,
        exact: true,
      })
      .click();

    await expect(switcher).toContainText(
      firstOrganization.name
    );

    // Client-side navigation preserves Zustand state.
    await page
      .getByRole("link", {
        name: "Projects",
        exact: true,
      })
      .click();

    await expect(page).toHaveURL(/\/projects$/);

    await expect(
      page.getByText(firstProject.name, { exact: true })
    ).toBeVisible();

    await expect(
      page.getByText(secondProject.name, { exact: true })
    ).toHaveCount(0);

    await switcher.click();

    await page
      .getByRole("option", {
        name: secondOrganization.name,
        exact: true,
      })
      .click();

    await expect(switcher).toContainText(
      secondOrganization.name
    );

    await expect(
      page.getByText(secondProject.name, { exact: true })
    ).toBeVisible();

    await expect(
      page.getByText(firstProject.name, { exact: true })
    ).toHaveCount(0);
  });

  // Test 7: Persistence after browser reload

  test("preserves organization data after browser reload", async ({
    page,
    request,
  }) => {
    const user = await registerTestUser(request);

    const organization = await createOrganization(
      request,
      user.accessToken
    );

    await loginAs(page, user.email, user.password);

    await page.goto("/organizations");

    const workspace = page.getByText(
      `Workspace: ${organization.slug}`,
      { exact: true }
    );

    await expect(workspace).toBeVisible();

    await page.reload();

    await expect(page).toHaveURL(/\/organizations$/);

    await expect(workspace).toBeVisible();

    await expect(
      page.getByRole("combobox", {
        name: "Select organization",
      })
    ).toContainText(organization.name);

    await expect(
      page.getByRole("button", {
        name: "Active workspace",
        exact: true,
      })
    ).toBeDisabled();
  });

  // Test 8: Unauthorized cross-tenant access

  test("prevents unauthorized cross-tenant organization access", async ({
    page,
    request,
  }) => {
    const owner = await registerTestUser(request);

    const outsider = await registerTestUser(request);

    const privateOrganization = await createOrganization(
      request,
      owner.accessToken
    );

    const outsiderOrganization = await createOrganization(
      request,
      outsider.accessToken
    );

    const headers = {
      Authorization: `Bearer ${outsider.accessToken}`,
    };

    const organizationResponse = await request.get(
      `${API_URL}/organizations/${privateOrganization.id}`,
      { headers }
    );

    expect(organizationResponse.status()).toBe(403);

    const membersResponse = await request.get(
      `${API_URL}/organizations/${privateOrganization.id}/members`,
      { headers }
    );

    expect(membersResponse.status()).toBe(403);

    await loginAs(
      page,
      outsider.email,
      outsider.password
    );

    await page.goto("/organizations");

    await expect(
      page.getByText(
        `Workspace: ${outsiderOrganization.slug}`,
        { exact: true }
      )
    ).toBeVisible();

    await expect(
      page.getByText(
        `Workspace: ${privateOrganization.slug}`,
        { exact: true }
      )
    ).toHaveCount(0);

    await page
      .getByRole("combobox", {
        name: "Select organization",
      })
      .click();

    await expect(
      page.getByRole("option", {
        name: outsiderOrganization.name,
        exact: true,
      })
    ).toBeVisible();

    await expect(
      page.getByRole("option", {
        name: privateOrganization.name,
        exact: true,
      })
    ).toHaveCount(0);
  });

  // Test 9: Unauthorized organization modification

  test("prevents unauthorized organization modifications", async ({
    request,
  }) => {
    const owner = await registerTestUser(request);

    const outsider = await registerTestUser(request);

    const organization = await createOrganization(
      request,
      owner.accessToken
    );

    const unauthorizedResponse = await request.patch(
      `${API_URL}/organizations/${organization.id}`,
      {
        headers: {
          Authorization: `Bearer ${outsider.accessToken}`,
        },

        data: {
          name: "Unauthorized Organization Update",
        },
      }
    );

    expect(unauthorizedResponse.status()).toBe(403);

    const errorBody = await unauthorizedResponse.json();

    expect(errorBody.success).toBe(false);

    const ownerResponse = await request.get(
      `${API_URL}/organizations/${organization.id}`,
      {
        headers: {
          Authorization: `Bearer ${owner.accessToken}`,
        },
      }
    );

    expect(ownerResponse.status()).toBe(200);

    const body = await ownerResponse.json();

    expect(body.data.id).toBe(organization.id);

    expect(body.data.name).toBe(organization.name);

    expect(body.data.slug).toBe(organization.slug);
  });
});
