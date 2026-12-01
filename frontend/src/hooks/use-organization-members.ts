"use client";

import { useQuery } from "@tanstack/react-query";

import { organizationService } from "@/services/organization.service";
import { useAuthStore } from "@/store/auth-store";

export function useOrganizationMembers(
  organizationId?: string
) {
  const user = useAuthStore((state) => state.user);

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const query = useQuery({
    queryKey: [
      "organization-members",
      user?.id,
      organizationId,
    ],

    queryFn: () =>
      organizationService.getMembers(
        organizationId!
      ),

    enabled:
      isAuthenticated &&
      !!user &&
      !!organizationId,
  });

  return {
    ...query,
    members: query.data ?? [],
  };
}