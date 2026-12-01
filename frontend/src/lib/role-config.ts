import type { Role, PlatformRole } from "@/types";

export type DashboardRole = Role | "PLATFORM_ADMIN";

interface RoleConfig {
  label: string;
  description: string;
  dashboardTitle: string;
  badgeClassName: string;
  capabilities: string[];
}

export const roleConfig: Record<
  DashboardRole,
  RoleConfig
> = {
  PLATFORM_ADMIN: {
    label: "Platform Administrator",
    description:
      "Monitor and manage the WorkSphere platform.",
    dashboardTitle: "Platform Administration",
    badgeClassName:
      "bg-purple-100 text-purple-700 border-purple-200",
    capabilities: [
      "View platform-wide statistics",
      "Monitor organizations",
      "Monitor registered users",
    ],
  },

  OWNER: {
    label: "Organization Owner",
    description:
      "Manage your organization, projects and team.",
    dashboardTitle: "Organization Overview",
    badgeClassName:
      "bg-blue-100 text-blue-700 border-blue-200",
    capabilities: [
      "Manage organization settings",
      "View organization members",
      "Create and manage projects",
      "Assign and manage tasks",
      "Monitor project progress",
    ],
  },

  MANAGER: {
    label: "Project Manager",
    description:
      "Manage projects, assignments and team progress.",
    dashboardTitle: "Project Management Overview",
    badgeClassName:
      "bg-cyan-100 text-cyan-700 border-cyan-200",
    capabilities: [
      "Create and update projects",
      "Create and assign tasks",
      "Manage task progress",
      "Monitor project completion",
    ],
  },

  MEMBER: {
    label: "Team Member",
    description:
      "Track your assigned tasks and responsibilities.",
    dashboardTitle: "My Work Overview",
    badgeClassName:
      "bg-green-100 text-green-700 border-green-200",
    capabilities: [
      "View organization projects",
      "View assigned tasks",
      "Update assigned task status",
      "Track personal progress",
    ],
  },

  AUDITOR: {
    label: "Auditor",
    description:
      "Monitor organization activity with read-only access.",
    dashboardTitle: "Audit Overview",
    badgeClassName:
      "bg-amber-100 text-amber-700 border-amber-200",
    capabilities: [
      "View organization projects",
      "View organization tasks",
      "View organization members",
      "Monitor project progress",
    ],
  },
};

export function resolveDashboardRole(
  platformRole?: PlatformRole | null,
  organizationRole?: Role | null
): DashboardRole | null {
  if (platformRole === "PLATFORM_ADMIN") {
    return "PLATFORM_ADMIN";
  }

  return organizationRole ?? null;
}