import { test, expect } from "@playwright/test";

test.describe("WorkSphere browser smoke tests", () => {
  test("loads the login page successfully", async ({ page }) => {
    await page.goto("/login");

    await expect(
      page.getByRole("heading", {
        name: "Welcome back",
      })
    ).toBeVisible();

    await expect(
      page.getByLabel("Email address")
    ).toBeVisible();

    await expect(
      page.getByRole("button", {
        name: "Sign in",
        exact: true,
      })
    ).toBeEnabled();
  });

  test("redirects unauthenticated users to login", async ({
    page,
  }) => {
    await page.goto("/dashboard");

    await expect(page).toHaveURL(/\/login$/);

    await expect(
      page.getByRole("heading", {
        name: "Welcome back",
      })
    ).toBeVisible();
  });

  test("navigates from login to registration", async ({
    page,
  }) => {
    await page.goto("/login");

    await page.getByRole("link", {
      name: "Create account",
    }).click();

    await expect(page).toHaveURL(/\/register$/);

    await expect(
      page.getByRole("heading", {
        name: "Create your account",
      })
    ).toBeVisible();
  });
});