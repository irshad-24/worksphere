"use client";

import { useAuthStore } from "@/store/auth-store";
import { useOrganizations } from "@/hooks/use-organizations";

import {
  resolveDashboardRole,
  roleConfig,
} from "@/lib/role-config";

export function useRole() {
  const user = useAuthStore((state) => state.user);

  const {
    activeRole,
    activeMembership,
    activeOrganization,
    isLoading,
    isError,
  } = useOrganizations();

  const platformRole = user?.platformRole;

  const dashboardRole = resolveDashboardRole(
    platformRole,
    activeRole
  );

  const config = dashboardRole
    ? roleConfig[dashboardRole]
    : null;

  return {
    user,
    platformRole,
    organizationRole: activeRole,
    dashboardRole,
    config,
    activeMembership,
    activeOrganization,
    isLoading,
    isError,

    isPlatformAdmin:
      platformRole === "PLATFORM_ADMIN",

    isOwner: activeRole === "OWNER",

    isManager: activeRole === "MANAGER",

    isMember: activeRole === "MEMBER",

    isAuditor: activeRole === "AUDITOR",
  };
}