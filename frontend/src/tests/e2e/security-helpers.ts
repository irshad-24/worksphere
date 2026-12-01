import { expect } from "@playwright/test";

import type {
  APIRequestContext,
} from "@playwright/test";

import { execFileSync } from "node:child_process";
import path from "node:path";

import type { Membership } from "@/types";

import {
  registerTestUser,
  setupTaskWorkspace,
  taskURL,
} from "./helpers";

type TestRole =
  | "MANAGER"
  | "MEMBER"
  | "AUDITOR";

export async function createRoleUser(
  request: APIRequestContext,
  organizationId: string,
  role: TestRole
) {
  const user = await registerTestUser(request);

  const backendDirectory = path.resolve(
    process.cwd(),
    "../backend"
  );

  const tsxPath = path.join(
    backendDirectory,
    "node_modules",
    "tsx",
    "dist",
    "cli.mjs"
  );

  const output = execFileSync(
    process.execPath,
    [
      tsxPath,
      "scripts/e2e-membership.ts",
      user.id,
      organizationId,
      role,
    ],
    {
      cwd: backendDirectory,
      encoding: "utf8",
      timeout: 30000,
    }
  );

  const membership = JSON.parse(
    output.trim()
  ) as Membership;

  expect(membership.userId).toBe(user.id);

  expect(membership.organizationId).toBe(
    organizationId
  );

  expect(membership.role).toBe(role);

  return {
    ...user,
    membership,
  };
}

export async function setupSecurityWorkspace(
  request: APIRequestContext
) {
  const workspace =
    await setupTaskWorkspace(request);

  const manager = await createRoleUser(
    request,
    workspace.organization.id,
    "MANAGER"
  );

  const member = await createRoleUser(
    request,
    workspace.organization.id,
    "MEMBER"
  );

  const auditor = await createRoleUser(
    request,
    workspace.organization.id,
    "AUDITOR"
  );

  return {
    ...workspace,
    manager,
    member,
    auditor,
  };
}

export async function patchTask(
  request: APIRequestContext,
  accessToken: string,
  organizationId: string,
  projectId: string,
  taskId: string,
  data: Record<string, unknown>
) {
  return request.patch(
    taskURL(
      organizationId,
      projectId,
      taskId
    ),
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      data,
    }
  );
}