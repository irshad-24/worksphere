"use client";

import { useQuery } from "@tanstack/react-query";

import { projectService } from "@/services/project.service";
import { useOrganizations } from "@/hooks/use-organizations";
import { useAuthStore } from "@/store/auth-store";

export function useProjects() {
  const user = useAuthStore((state) => state.user);

  const {
    activeOrganization,
    activeRole,
    isLoading: isOrganizationLoading,
    isError: isOrganizationError,
    refetch: refetchOrganizations,
  } = useOrganizations();

  const organizationId = activeOrganization?.id;

  const query = useQuery({
    queryKey: [
      "projects",
      user?.id,
      organizationId,
    ],

    queryFn: () =>
      projectService.getProjects(organizationId!),

    enabled: !!user && !!organizationId,
  });

  return {
    ...query,
    projects: query.data ?? [],
    organizationId,
    activeOrganization,
    activeRole,
    isOrganizationLoading,
    isOrganizationError,
    refetchOrganizations,
  };
}