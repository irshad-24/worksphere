"use client";

import axios from "axios";

import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { toast } from "sonner";

import {
  taskService,
  type CreateTaskInput,
  type UpdateTaskInput,
} from "@/services/task.service";

import { useAuthStore } from "@/store/auth-store";
import { getApiErrorMessage } from "@/lib/api-error";

export function useTaskMutations(
  organizationId: string,
  projectId: string
) {
  const queryClient = useQueryClient();

  const user = useAuthStore((state) => state.user);

  const taskQueryKey = [
    "tasks",
    user?.id,
    organizationId,
    projectId,
  ];

  async function refreshData() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: taskQueryKey,
      }),

      queryClient.invalidateQueries({
        queryKey: [
          "projects",
          user?.id,
          organizationId,
        ],
      }),
    ]);
  }

  const createTask = useMutation({
    mutationFn: (input: CreateTaskInput) =>
      taskService.createTask(
        organizationId,
        projectId,
        input
      ),

    onSuccess: async () => {
      await refreshData();

      toast.success("Task created successfully");
    },

    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });

  const updateTask = useMutation({
    mutationFn: ({
      taskId,
      input,
    }: {
      taskId: string;
      input: UpdateTaskInput;
    }) =>
      taskService.updateTask(
        organizationId,
        projectId,
        taskId,
        input
      ),

    onSuccess: async () => {
      await refreshData();

      toast.success("Task updated successfully");
    },

    onError: async (error) => {
      if (
        axios.isAxiosError(error) &&
        error.response?.status === 409
      ) {
        await refreshData();

        toast.error(
          "Task was modified or a conflict occurred. " +
          "Latest data has been loaded. " +
          "Review the task before trying again."
        );

        return;
      }

      toast.error(getApiErrorMessage(error));
    },
  });

  const deleteTask = useMutation({
    mutationFn: (taskId: string) =>
      taskService.deleteTask(
        organizationId,
        projectId,
        taskId
      ),

    onSuccess: async () => {
      await refreshData();

      toast.success("Task deleted successfully");
    },

    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });

  return {
    createTask,
    updateTask,
    deleteTask,
  };
}