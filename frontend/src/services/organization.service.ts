import api from "@/lib/api";

import type {
  ApiResponse,
  Membership,
  Organization,
} from "@/types";

export interface CreateOrganizationInput {
  name: string;
  slug: string;
}

export interface UpdateOrganizationInput {
  name: string;
}

export const organizationService = {
  async getOrganizations() {
    const response = await api.get<
      ApiResponse<Membership[]>
    >("/organizations");

    return response.data.data;
  },

  async getOrganization(organizationId: string) {
    const response = await api.get<
      ApiResponse<Organization>
    >(`/organizations/${organizationId}`);

    return response.data.data;
  },

  async createOrganization(
    input: CreateOrganizationInput
  ) {
    const response = await api.post<
      ApiResponse<Organization>
    >("/organizations", input);

    return response.data.data;
  },

  async updateOrganization(
    organizationId: string,
    input: UpdateOrganizationInput
  ) {
    const response = await api.patch<
      ApiResponse<Organization>
    >(`/organizations/${organizationId}`, input);

    return response.data.data;
  },

  async getMembers(organizationId: string) {
    const response = await api.get<
      ApiResponse<Membership[]>
    >(`/organizations/${organizationId}/members`);

    return response.data.data;
  },
};