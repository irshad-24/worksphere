import api from "@/lib/api";

import type {
  ApiResponse,
  Project,
  ProjectStatus,
} from "@/types";

export interface CreateProjectInput {
  name: string;
  description?: string;
  status: ProjectStatus;
  startDate?: string;
  endDate?: string;
}

export type UpdateProjectInput =
  Partial<CreateProjectInput>;

export const projectService = {
  async getProjects(organizationId: string) {
    const response = await api.get<
      ApiResponse<Project[]>
    >(`/organizations/${organizationId}/projects`);

    return response.data.data;
  },

  async getProject(
    organizationId: string,
    projectId: string
  ) {
    const response = await api.get<
      ApiResponse<Project>
    >(
      `/organizations/${organizationId}/projects/${projectId}`
    );

    return response.data.data;
  },

  async createProject(
    organizationId: string,
    input: CreateProjectInput
  ) {
    const response = await api.post<
      ApiResponse<Project>
    >(
      `/organizations/${organizationId}/projects`,
      input
    );

    return response.data.data;
  },

  async updateProject(
    organizationId: string,
    projectId: string,
    input: UpdateProjectInput
  ) {
    const response = await api.patch<
      ApiResponse<Project>
    >(
      `/organizations/${organizationId}/projects/${projectId}`,
      input
    );

    return response.data.data;
  },

  async deleteProject(
    organizationId: string,
    projectId: string
  ) {
    const response = await api.delete<
      ApiResponse<Project>
    >(
      `/organizations/${organizationId}/projects/${projectId}`
    );

    return response.data.data;
  },
};