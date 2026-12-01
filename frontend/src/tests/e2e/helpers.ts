
import { expect } from "@playwright/test";

import type {
  Page,
  APIRequestContext,
} from "@playwright/test";

import { randomUUID } from "node:crypto";

import type {
  Task,
  Membership,
} from "@/types";

import type {
  CreateTaskInput,
} from "@/services/task.service";

export const API_URL =
  process.env.E2E_API_URL ||
  "http://localhost:5000/api/v1";

export function uniqueId() {
  return randomUUID();
}

export function createTestUser() {
  const id = uniqueId();

  return {
    name: "WorkSphere E2E User",
    email: `e2e-${id}@example.com`,
    password: `WsTestAa1!${id}`,
  };
}

export async function registerTestUser(
  request: APIRequestContext
) {
  const user = createTestUser();

  const response = await request.post(
    `${API_URL}/auth/register`,
    {
      data: user,
    }
  );

  expect(response.status()).toBe(201);

  const body = await response.json();

  expect(body.success).toBe(true);
  expect(body.data.accessToken).toBeTruthy();

  return {
    ...user,
    id: body.data.user.id as string,
    accessToken: body.data.accessToken as string,
  };
}

export async function loginAs(
  page: Page,
  email: string,
  password: string
) {
  await page.goto("/login");

  await page
    .getByLabel("Email address")
    .fill(email);

  await page
    .getByLabel("Password", { exact: true })
    .fill(password);

  await page
    .getByRole("button", {
      name: "Sign in",
      exact: true,
    })
    .click();

  await expect(page).toHaveURL(/\/dashboard$/);
}

export async function createOrganization(
  request: APIRequestContext,
  accessToken: string
) {
  const id = uniqueId();

  const input = {
    name: `E2E Organization ${id.slice(0, 8)}`,
    slug: `e2e-org-${id}`,
  };

  const response = await request.post(
    `${API_URL}/organizations`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      data: input,
    }
  );

  expect(response.status()).toBe(201);

  const body = await response.json();

  expect(body.success).toBe(true);

  return body.data as {
    id: string;
    name: string;
    slug: string;
  };
}

export async function createProject(
  request: APIRequestContext,
  accessToken: string,
  organizationId: string
) {
  const input = {
    name: `E2E Project ${uniqueId().slice(0, 8)}`,
    description: "Created for automated browser testing",
    status: "ACTIVE",
  };

  const response = await request.post(
    `${API_URL}/organizations/${organizationId}/projects`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      data: input,
    }
  );

  expect(response.status()).toBe(201);

  const body = await response.json();

  expect(body.success).toBe(true);

  return body.data as {
    id: string;
    organizationId: string;
    name: string;
    description: string;
    status: string;
  };
}

// Build the task API endpoint.

export function taskURL(
  organizationId: string,
  projectId: string,
  taskId?: string
) {
  const base =
    `${API_URL}/organizations/${organizationId}` +
    `/projects/${projectId}/tasks`;

  return taskId ? `${base}/${taskId}` : base;
}

// Create a task using the real backend API.

export async function createTask(
  request: APIRequestContext,
  accessToken: string,
  organizationId: string,
  projectId: string,
  overrides: Partial<CreateTaskInput> = {}
): Promise<Task> {
  const input: CreateTaskInput = {
    title: `E2E Task ${uniqueId().slice(0, 8)}`,
    description: "Created for automated task testing",
    status: "TODO",
    priority: "MEDIUM",
    ...overrides,
  };

  const response = await request.post(
    taskURL(organizationId, projectId),
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      data: input,
    }
  );

  expect(response.status()).toBe(201);

  const body = await response.json();

  expect(body.success).toBe(true);

  return body.data as Task;
}

// Retrieve a single task.

export async function getTask(
  request: APIRequestContext,
  accessToken: string,
  organizationId: string,
  projectId: string,
  taskId: string
): Promise<Task> {
  const response = await request.get(
    taskURL(organizationId, projectId, taskId),
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  expect(response.status()).toBe(200);

  const body = await response.json();

  expect(body.success).toBe(true);

  return body.data as Task;
}

// Retrieve all tasks in a project.

export async function getTasks(
  request: APIRequestContext,
  accessToken: string,
  organizationId: string,
  projectId: string
): Promise<Task[]> {
  const response = await request.get(
    taskURL(organizationId, projectId),
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  expect(response.status()).toBe(200);

  const body = await response.json();

  expect(body.success).toBe(true);

  return body.data as Task[];
}

// Retrieve the user's organization membership.

export async function getMembership(
  request: APIRequestContext,
  accessToken: string,
  organizationId: string,
  userId: string
): Promise<Membership> {
  const response = await request.get(
    `${API_URL}/organizations/${organizationId}/members`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  expect(response.status()).toBe(200);

  const body = await response.json();

  expect(body.success).toBe(true);

  const members = body.data as Membership[];

  const membership = members.find(
    (member) => member.userId === userId
  );

  if (!membership) {
    throw new Error(
      "Expected organization membership was not found."
    );
  }

  return membership;
}

// Create an isolated workspace for task testing.

export async function setupTaskWorkspace(
  request: APIRequestContext
) {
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

  const membership = await getMembership(
    request,
    user.accessToken,
    organization.id,
    user.id
  );

  return {
    user,
    organization,
    project,
    membership,
  };
}

// Navigate to the task management page.

export async function openTasksPage(
  page: Page,
  email: string,
  password: string
) {
  await loginAs(page, email, password);

  await page.goto("/tasks");

  await expect(
    page.getByRole("heading", {
      name: "Task Management",
      exact: true,
    })
  ).toBeVisible();

  await expect(
    page.getByRole("region", {
      name: "To do tasks",
      exact: true,
    })
  ).toBeVisible();
}

// Locate a specific task card using its heading.

export function getTaskCard(
  page: Page,
  title: string
) {
  return page
    .locator('[data-slot="card"]')
    .filter({
      has: page.getByRole("heading", {
        name: title,
        exact: true,
      }),
    });
}
