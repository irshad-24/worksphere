import api from "@/lib/api";

import type {
  ApiResponse,
} from "@/types";

import type {
  PlatformStats,
  AdminUser,
  AdminOrganization,
  PaginatedResponse,
} from "@/types/admin";

export const adminService = {
  async getStats() {
    const response =
      await api.get<
        ApiResponse<PlatformStats>
      >("/admin/stats");

    return response.data.data;
  },

  async getUsers(
    page = 1,
    limit = 10
  ) {
    const response =
      await api.get<
        ApiResponse<
          PaginatedResponse<AdminUser>
        >
      >("/admin/users", {
        params: {
          page,
          limit,
        },
      });

    return response.data.data;
  },

  async getOrganizations(
    page = 1,
    limit = 10
  ) {
    const response =
      await api.get<
        ApiResponse<
          PaginatedResponse<AdminOrganization>
        >
      >("/admin/organizations", {
        params: {
          page,
          limit,
        },
      });

    return response.data.data;
  },
};