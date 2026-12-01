import api from "@/lib/api";

import type {
  ApiResponse,
  Task,
  TaskStatus,
  Priority,
} from "@/types";

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: Priority;
  assigneeId?: string;
  dueDate?: string;
  parentTaskId?: string;
  milestoneId?: string;
}

export interface UpdateTaskInput
  extends Partial<CreateTaskInput> {
  version: number;
}

function taskPath(
  organizationId: string,
  projectId: string
) {
  return `/organizations/${organizationId}/projects/${projectId}/tasks`;
}

export const taskService = {
  async getTasks(
    organizationId: string,
    projectId: string
  ) {
    const response = await api.get<
      ApiResponse<Task[]>
    >(taskPath(organizationId, projectId));

    return response.data.data;
  },

  async getTask(
    organizationId: string,
    projectId: string,
    taskId: string
  ) {
    const response = await api.get<
      ApiResponse<Task>
    >(
      `${taskPath(organizationId, projectId)}/${taskId}`
    );

    return response.data.data;
  },

  async createTask(
    organizationId: string,
    projectId: string,
    input: CreateTaskInput
  ) {
    const response = await api.post<
      ApiResponse<Task>
    >(
      taskPath(organizationId, projectId),
      input
    );

    return response.data.data;
  },

  async updateTask(
    organizationId: string,
    projectId: string,
    taskId: string,
    input: UpdateTaskInput
  ) {
    const response = await api.patch<
      ApiResponse<Task>
    >(
      `${taskPath(organizationId, projectId)}/${taskId}`,
      input
    );

    return response.data.data;
  },

  async deleteTask(
    organizationId: string,
    projectId: string,
    taskId: string
  ) {
    const response = await api.delete(
      `${taskPath(organizationId, projectId)}/${taskId}`
    );

    return response.data;
  },
};