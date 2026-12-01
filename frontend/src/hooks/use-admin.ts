"use client";

import {
  useQuery,
} from "@tanstack/react-query";

import {
  adminService,
} from "@/services/admin.service";

import {
  useAuthStore,
} from "@/store/auth-store";

export function useAdminStats() {
  const user = useAuthStore(
    (state) => state.user
  );

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  return useQuery({
    queryKey: [
      "admin",
      user?.id,
      "stats",
    ],

    queryFn: adminService.getStats,

    enabled:
      isAuthenticated &&
      user?.platformRole === "PLATFORM_ADMIN",

    staleTime: 30000,
  });
}

export function useAdminUsers(
  page = 1,
  limit = 10
) {
  const user = useAuthStore(
    (state) => state.user
  );

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  return useQuery({
    queryKey: [
      "admin",
      user?.id,
      "users",
      page,
      limit,
    ],

    queryFn: () =>
      adminService.getUsers(
        page,
        limit
      ),

    enabled:
      isAuthenticated &&
      user?.platformRole === "PLATFORM_ADMIN",
  });
}

export function useAdminOrganizations(
  page = 1,
  limit = 10
) {
  const user = useAuthStore(
    (state) => state.user
  );

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  return useQuery({
    queryKey: [
      "admin",
      user?.id,
      "organizations",
      page,
      limit,
    ],

    queryFn: () =>
      adminService.getOrganizations(
        page,
        limit
      ),

    enabled:
      isAuthenticated &&
      user?.platformRole === "PLATFORM_ADMIN",
  });
}