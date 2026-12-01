"use client";

import { useQuery } from "@tanstack/react-query";

import { taskService } from "@/services/task.service";
import { useAuthStore } from "@/store/auth-store";

export function useTasks(
  organizationId?: string,
  projectId?: string
) {
  const user = useAuthStore((state) => state.user);

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const query = useQuery({
    queryKey: [
      "tasks",
      user?.id,
      organizationId,
      projectId,
    ],

    queryFn: () =>
      taskService.getTasks(
        organizationId!,
        projectId!
      ),

    enabled:
      isAuthenticated &&
      !!user &&
      !!organizationId &&
      !!projectId,
  });

  return {
    ...query,
    tasks: query.data ?? [],
  };
}