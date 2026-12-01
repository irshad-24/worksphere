import { describe, it, expect } from "vitest";

import {
  canEditOrganization,
  canManageProjects,
  canDeleteProject,
  canManageTasks,
  canDeleteTask,
  canUpdateTaskStatus,
  canAccessAdministration,
} from "@/lib/permissions";

import type {
  Role,
  PlatformRole,
  Task,
} from "@/types";

const assignedTask: Task = {
  id: "task-001",
  organizationId: "org-001",
  projectId: "project-001",
  milestoneId: null,
  parentTaskId: null,
  assigneeId: "membership-001",
  title: "Develop Authentication Module",
  description: "Implement JWT authentication",
  status: "TODO",
  priority: "HIGH",
  dueDate: null,
  completedAt: null,
  version: 1,
  createdAt: "2026-11-30T10:00:00.000Z",
  updatedAt: "2026-11-30T10:00:00.000Z",
};

const unassignedTask: Task = {
  ...assignedTask,
  assigneeId: null,
};

type RoleCase = [
  Role | null | undefined,
  boolean
];

const ownerOnlyCases: RoleCase[] = [
  ["OWNER", true],
  ["MANAGER", false],
  ["MEMBER", false],
  ["AUDITOR", false],
  [null, false],
  [undefined, false],
];

const managementCases: RoleCase[] = [
  ["OWNER", true],
  ["MANAGER", true],
  ["MEMBER", false],
  ["AUDITOR", false],
  [null, false],
  [undefined, false],
];

describe("Organization permissions", () => {
  it.each(ownerOnlyCases)(
    "organization editing for role %s should be %s",
    (role, expected) => {
      expect(
        canEditOrganization(role)
      ).toBe(expected);
    }
  );
});

describe("Project management permissions", () => {
  it.each(managementCases)(
    "project management for role %s should be %s",
    (role, expected) => {
      expect(
        canManageProjects(role)
      ).toBe(expected);
    }
  );
});

describe("Project deletion permissions", () => {
  it.each(ownerOnlyCases)(
    "project deletion for role %s should be %s",
    (role, expected) => {
      expect(
        canDeleteProject(role)
      ).toBe(expected);
    }
  );
});

describe("Task management permissions", () => {
  it.each(managementCases)(
    "task management for role %s should be %s",
    (role, expected) => {
      expect(
        canManageTasks(role)
      ).toBe(expected);
    }
  );
});

describe("Task deletion permissions", () => {
  it.each(managementCases)(
    "task deletion for role %s should be %s",
    (role, expected) => {
      expect(
        canDeleteTask(role)
      ).toBe(expected);
    }
  );
});

describe("Task status update permissions", () => {
  it("allows owners to update any task status", () => {
    expect(
      canUpdateTaskStatus(
        "OWNER",
        "membership-999",
        assignedTask
      )
    ).toBe(true);
  });

  it("allows managers to update any task status", () => {
    expect(
      canUpdateTaskStatus(
        "MANAGER",
        "membership-999",
        assignedTask
      )
    ).toBe(true);
  });

  it("allows members to update their assigned tasks", () => {
    expect(
      canUpdateTaskStatus(
        "MEMBER",
        "membership-001",
        assignedTask
      )
    ).toBe(true);
  });

  it("prevents members from updating another member's task", () => {
    expect(
      canUpdateTaskStatus(
        "MEMBER",
        "membership-002",
        assignedTask
      )
    ).toBe(false);
  });

  it("prevents members from updating unassigned tasks", () => {
    expect(
      canUpdateTaskStatus(
        "MEMBER",
        "membership-001",
        unassignedTask
      )
    ).toBe(false);
  });

  it("prevents members without a membership ID from updating tasks", () => {
    expect(
      canUpdateTaskStatus(
        "MEMBER",
        null,
        assignedTask
      )
    ).toBe(false);
  });

  it("prevents members with undefined membership IDs from updating tasks", () => {
    expect(
      canUpdateTaskStatus(
        "MEMBER",
        undefined,
        assignedTask
      )
    ).toBe(false);
  });

  it("prevents members with empty membership IDs from updating tasks", () => {
    expect(
      canUpdateTaskStatus(
        "MEMBER",
        "",
        assignedTask
      )
    ).toBe(false);
  });

  it("prevents auditors from updating task status even when assigned", () => {
    expect(
      canUpdateTaskStatus(
        "AUDITOR",
        "membership-001",
        assignedTask
      )
    ).toBe(false);
  });

  it("prevents users without an organization role from updating tasks", () => {
    expect(
      canUpdateTaskStatus(
        null,
        "membership-001",
        assignedTask
      )
    ).toBe(false);
  });

  it("prevents users with undefined roles from updating tasks", () => {
    expect(
      canUpdateTaskStatus(
        undefined,
        "membership-001",
        assignedTask
      )
    ).toBe(false);
  });

  it("allows owners to update unassigned tasks", () => {
    expect(
      canUpdateTaskStatus(
        "OWNER",
        "membership-999",
        unassignedTask
      )
    ).toBe(true);
  });

  it("allows managers to update unassigned tasks", () => {
    expect(
      canUpdateTaskStatus(
        "MANAGER",
        "membership-999",
        unassignedTask
      )
    ).toBe(true);
  });
});

describe("Platform administration permissions", () => {
  const platformCases: [
    PlatformRole | null | undefined,
    boolean
  ][] = [
    ["PLATFORM_ADMIN", true],
    ["USER", false],
    [null, false],
    [undefined, false],
  ];

  it.each(platformCases)(
    "administration access for platform role %s should be %s",
    (role, expected) => {
      expect(
        canAccessAdministration(role)
      ).toBe(expected);
    }
  );
});