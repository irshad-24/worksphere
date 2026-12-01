import type {
  Role,
  PlatformRole,
  Task,
} from "@/types";

export function canEditOrganization(
  role: Role | null | undefined
): boolean {
  return role === "OWNER";
}

export function canManageProjects(
  role: Role | null | undefined
): boolean {
  return role === "OWNER" || role === "MANAGER";
}

export function canDeleteProject(
  role: Role | null | undefined
): boolean {
  return role === "OWNER";
}

export function canManageTasks(
  role: Role | null | undefined
): boolean {
  return role === "OWNER" || role === "MANAGER";
}

export function canDeleteTask(
  role: Role | null | undefined
): boolean {
  return role === "OWNER" || role === "MANAGER";
}

export function canUpdateTaskStatus(
  role: Role | null | undefined,
  membershipId: string | null | undefined,
  task: Task
): boolean {
  if (role === "OWNER" || role === "MANAGER") {
    return true;
  }

  if (role === "MEMBER") {
    return (
      !!membershipId &&
      task.assigneeId === membershipId
    );
  }

  return false;
}

export function canAccessAdministration(
  role: PlatformRole | null | undefined
): boolean {
  return role === "PLATFORM_ADMIN";
}