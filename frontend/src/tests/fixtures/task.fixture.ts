import type { Task, User } from "@/types";

export const mockUser: User = {
  id: "user-001",
  name: "Test User",
  email: "test@worksphere.com",
  platformRole: "USER",
  isActive: true,
  createdAt: "2026-11-30T10:00:00.000Z",
};

export const organizationId = "org-001";
export const projectId = "project-001";

export function makeTask(
  overrides: Partial<Task> = {}
): Task {
  return {
    id: "task-001",
    organizationId,
    projectId,
    milestoneId: null,
    parentTaskId: null,
    assigneeId: null,
    title: "Develop authentication module",
    description: "Implement secure authentication",
    status: "TODO",
    priority: "MEDIUM",
    dueDate: null,
    completedAt: null,
    version: 1,
    createdAt: "2026-11-30T10:00:00.000Z",
    updatedAt: "2026-11-30T10:00:00.000Z",
    ...overrides,
  };
}

export function makeApiError(status: number) {
  return {
    isAxiosError: true,
    response: {
      status,
      data: {
        message: "Sensitive internal server information",
      },
    },
  };
}