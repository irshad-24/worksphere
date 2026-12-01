"use client";

import { useQueries } from "@tanstack/react-query";

import { useAuthStore } from "@/store/auth-store";
import { useProjects } from "@/hooks/use-projects";
import { useOrganizations } from "@/hooks/use-organizations";
import { useOrganizationMembers } from "@/hooks/use-organization-members";

import { taskService } from "@/services/task.service";

export function useDashboardStats() {
  const user = useAuthStore((state) => state.user);

  const {
    activeMembership,
    activeRole,
  } = useOrganizations();

  const {
    projects,
    organizationId,
    isLoading: isProjectsLoading,
    isError: isProjectsError,
    refetch: refetchProjects,
  } = useProjects();

  const {
    members,
    isLoading: isMembersLoading,
    isError: isMembersError,
    refetch: refetchMembers,
  } = useOrganizationMembers(organizationId);

  const taskQueries = useQueries({
    queries: projects.map((project) => ({
      queryKey: [
        "tasks",
        user?.id,
        organizationId,
        project.id,
      ],

      queryFn: () =>
        taskService.getTasks(
          organizationId!,
          project.id
        ),

      enabled:
        !!user &&
        !!organizationId,
    })),
  });

  const allTasks = taskQueries.flatMap(
    (query) => query.data ?? []
  );

  const myTasks = allTasks.filter(
    (task) =>
      !!activeMembership?.id &&
      task.assigneeId === activeMembership.id
  );

  const visibleTasks =
    activeRole === "MEMBER"
      ? myTasks
      : allTasks;

  const completedTasks = visibleTasks.filter(
    (task) => task.status === "COMPLETED"
  ).length;

  const stats = {
    totalProjects: projects.length,

    activeProjects: projects.filter(
      (project) => project.status === "ACTIVE"
    ).length,

    completedProjects: projects.filter(
      (project) => project.status === "COMPLETED"
    ).length,

    totalMembers: members.length,

    totalTasks: visibleTasks.length,

    todoTasks: visibleTasks.filter(
      (task) => task.status === "TODO"
    ).length,

    inProgressTasks: visibleTasks.filter(
      (task) => task.status === "IN_PROGRESS"
    ).length,

    inReviewTasks: visibleTasks.filter(
      (task) => task.status === "IN_REVIEW"
    ).length,

    completedTasks,

    urgentTasks: visibleTasks.filter(
      (task) =>
        task.priority === "URGENT" &&
        task.status !== "COMPLETED"
    ).length,

    completionPercentage:
      visibleTasks.length > 0
        ? Math.round(
            (completedTasks /
              visibleTasks.length) *
              100
          )
        : 0,
  };

  const isLoading =
    isProjectsLoading ||
    isMembersLoading ||
    taskQueries.some(
      (query) => query.isLoading
    );

  const isError =
    isProjectsError ||
    isMembersError ||
    taskQueries.some(
      (query) => query.isError
    );

  async function refetch() {
    await Promise.all([
      refetchProjects(),
      refetchMembers(),
      ...taskQueries.map(
        (query) => query.refetch()
      ),
    ]);
  }

  return {
    stats,
    projects,
    members,
    allTasks,
    myTasks,
    visibleTasks,
    isLoading,
    isError,
    refetch,
  };
}