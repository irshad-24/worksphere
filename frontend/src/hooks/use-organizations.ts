"use client";

import { useQuery } from "@tanstack/react-query";
import { organizationService } from "@/services/organization.service";
import { useAuthStore } from "@/store/auth-store";
import { useOrganizationStore } from "@/store/organization-store";

export function useOrganizations() {
  const user = useAuthStore((state) => state.user);

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const activeOrganizationId = useOrganizationStore(
    (state) => state.activeOrganizationId
  );

  const query = useQuery({
    queryKey: ["organizations", user?.id],

    queryFn: organizationService.getOrganizations,

    enabled: isAuthenticated && !!user,
  });

  const memberships = query.data ?? [];

  const activeMembership =
    memberships.find(
      (membership) =>
        membership.organizationId === activeOrganizationId
    ) ?? memberships[0] ?? null;

  return {
    ...query,
    memberships,
    activeMembership,
    activeOrganization: activeMembership?.organization ?? null,
    activeRole: activeMembership?.role ?? null,
  };
}