import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { randomUUID } from "node:crypto";

const apiURL =
  process.env.E2E_API_URL ||
  "http://localhost:5000/api/v1";

function createTestUser() {
  const id = randomUUID();

  return {
    name: "Playwright Test User",
    email: `e2e-${id}@example.com`,
    password: `WsTestAa1!${id}`,
  };
}

async function login(
  page: Page,
  email: string,
  password: string
) {
  await page.goto("/login");

  await page.getByLabel("Email address").fill(email);

  await page
    .getByLabel("Password", { exact: true })
    .fill(password);

  await page
    .getByRole("button", {
      name: "Sign in",
      exact: true,
    })
    .click();
}

test.describe("WorkSphere authentication E2E", () => {
  test("registers a new user successfully", async ({ page }) => {
    const user = createTestUser();

    await page.goto("/register");

    await page
      .getByLabel("Full name")
      .fill(user.name);

    await page
      .getByLabel("Email address")
      .fill(user.email);

    await page
      .getByLabel("Password", { exact: true })
      .fill(user.password);

    await page
      .getByLabel("Confirm password")
      .fill(user.password);

    await page
      .getByRole("button", {
        name: "Create account",
        exact: true,
      })
      .click();

    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("logs in with valid credentials", async ({
    page,
    request,
  }) => {
    const user = createTestUser();

    const response = await request.post(
      `${apiURL}/auth/register`,
      { data: user }
    );

    expect(response.status()).toBe(201);

    await login(page, user.email, user.password);

    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("rejects invalid login credentials safely", async ({
    page,
    request,
  }) => {
    const user = createTestUser();

    const response = await request.post(
      `${apiURL}/auth/register`,
      { data: user }
    );

    expect(response.status()).toBe(201);

    await login(
      page,
      user.email,
      "IncorrectPassword123!"
    );

    const errorAlert = page
      .getByRole("alert")
      .filter({
        hasText:
          "Authentication required or invalid credentials.",
      });

    await expect(errorAlert).toBeVisible();

    await expect(errorAlert).toHaveText(
      "Authentication required or invalid credentials."
    );

    await expect(page).toHaveURL(/\/login$/);
  });

  test("rejects duplicate email registration", async ({
    page,
    request,
  }) => {
    const user = createTestUser();

    const response = await request.post(
      `${apiURL}/auth/register`,
      { data: user }
    );

    expect(response.status()).toBe(201);

    await page.goto("/register");

    await page
      .getByLabel("Full name")
      .fill(user.name);

    await page
      .getByLabel("Email address")
      .fill(user.email);

    await page
      .getByLabel("Password", { exact: true })
      .fill(user.password);

    await page
      .getByLabel("Confirm password")
      .fill(user.password);

    await page
      .getByRole("button", {
        name: "Create account",
        exact: true,
      })
      .click();

    const errorAlert = page
      .getByRole("alert")
      .filter({
        hasText:
          "An account with this email already exists.",
      });

    await expect(errorAlert).toBeVisible();

    await expect(errorAlert).toHaveText(
      "An account with this email already exists."
    );

    await expect(page).toHaveURL(/\/register$/);
  });

  test("restores authentication after page reload", async ({
    page,
    request,
  }) => {
    const user = createTestUser();

    const response = await request.post(
      `${apiURL}/auth/register`,
      { data: user }
    );

    expect(response.status()).toBe(201);

    await login(page, user.email, user.password);

    await expect(page).toHaveURL(/\/dashboard$/);

    await page.reload();

    await expect(
      page.getByRole("button", {
        name: "Logout",
        exact: true,
      })
    ).toBeVisible();

    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("redirects authenticated users away from login", async ({
    page,
    request,
  }) => {
    const user = createTestUser();

    const response = await request.post(
      `${apiURL}/auth/register`,
      { data: user }
    );

    expect(response.status()).toBe(201);

    await login(page, user.email, user.password);

    await expect(page).toHaveURL(/\/dashboard$/);

    await page.goto("/login");

    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("denies normal users access to platform administration", async ({
    page,
    request,
  }) => {
    const user = createTestUser();

    const response = await request.post(
      `${apiURL}/auth/register`,
      { data: user }
    );

    expect(response.status()).toBe(201);

    await login(page, user.email, user.password);

    await expect(page).toHaveURL(/\/dashboard$/);

    await page.goto("/admin");

    await expect(
      page.getByRole("heading", {
        name: "Access denied",
      })
    ).toBeVisible();
  });

  test("logs out and blocks subsequent protected access", async ({
    page,
    request,
  }) => {
    const user = createTestUser();

    const response = await request.post(
      `${apiURL}/auth/register`,
      { data: user }
    );

    expect(response.status()).toBe(201);

    await login(page, user.email, user.password);

    await expect(page).toHaveURL(/\/dashboard$/);

    await page
      .getByRole("button", {
        name: "Logout",
        exact: true,
      })
      .click();

    await expect(page).toHaveURL(/\/login$/);

    await page.goto("/dashboard");

    await expect(page).toHaveURL(/\/login$/);

    await expect(
      page.getByRole("heading", {
        name: "Welcome back",
      })
    ).toBeVisible();
  });
});