"use client";

import Link from "next/link";

import {
  FolderKanban,
  Users,
  ListTodo,
  CheckCircle2,
  Clock,
  CircleAlert,
  TrendingUp,
  Loader2,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { StatCard } from "./stat-card";

import { useRole } from "@/hooks/use-role";
import { useDashboardStats } from "@/hooks/use-dashboard-stats";

import { RoleBadge } from "@/components/shared/role-badge";

import { TaskPriorityBadge } from "@/features/tasks/task-priority-badge";

import { TaskStatusBadge } from "@/features/tasks/task-status-badge";

import { ProjectStatusBadge } from "@/features/projects/project-status-badge";

import { roleConfig } from "@/lib/role-config";

export function WorkspaceDashboard() {
  const {
    user,
    organizationRole,
    activeOrganization,
  } = useRole();

  const {
    stats,
    projects,
    visibleTasks,
    isLoading,
    isError,
    refetch,
  } = useDashboardStats();

  if (!organizationRole) {
    return null;
  }

  const config = roleConfig[organizationRole];

  const isMember = organizationRole === "MEMBER";
  const isOwner = organizationRole === "OWNER";
  const isAuditor = organizationRole === "AUDITOR";

  const upcomingTasks = visibleTasks
    .filter(
      (task) => task.status !== "COMPLETED"
    )
    .sort((a, b) => {
      const aDate = a.dueDate
        ? Date.parse(a.dueDate)
        : Number.POSITIVE_INFINITY;

      const bDate = b.dueDate
        ? Date.parse(b.dueDate)
        : Number.POSITIVE_INFINITY;

      if (aDate === bDate) {
        return 0;
      }

      return aDate < bDate ? -1 : 1;
    })
    .slice(0, 5);

  const cards = isMember
    ? [
        {
          title: "Assigned tasks",
          value: stats.totalTasks,
          icon: ListTodo,
        },
        {
          title: "To do",
          value: stats.todoTasks,
          icon: Clock,
        },
        {
          title: "In progress",
          value: stats.inProgressTasks,
          icon: TrendingUp,
        },
        {
          title: "Completed",
          value: stats.completedTasks,
          icon: CheckCircle2,
        },
      ]
    : isOwner || isAuditor
      ? [
          {
            title: "Total projects",
            value: stats.totalProjects,
            icon: FolderKanban,
          },
          {
            title: "Organization members",
            value: stats.totalMembers,
            icon: Users,
          },
          {
            title: "Total tasks",
            value: stats.totalTasks,
            icon: ListTodo,
          },
          {
            title: "Task completion",
            value: `${stats.completionPercentage}%`,
            icon: CheckCircle2,
          },
        ]
      : [
          {
            title: "Active projects",
            value: stats.activeProjects,
            icon: FolderKanban,
          },
          {
            title: "Pending tasks",
            value: stats.todoTasks,
            icon: Clock,
          },
          {
            title: "In progress",
            value: stats.inProgressTasks,
            icon: TrendingUp,
          },
          {
            title: "Completed tasks",
            value: stats.completedTasks,
            icon: CheckCircle2,
          },
        ];

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            {activeOrganization?.name}
          </p>

          <h1 className="text-3xl font-bold tracking-tight">
            {config.dashboardTitle}
          </h1>

          <p className="text-muted-foreground">
            Welcome, {user?.name}.{" "}
            {config.description}
          </p>
        </div>

        <RoleBadge role={organizationRole} />
      </div>

      {/* Auditor Notice */}
      {isAuditor && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />

          <div>
            <p className="font-medium">
              Read-only workspace
            </p>

            <p className="mt-1 text-sm">
              You can monitor projects, tasks and
              organization members, but you cannot
              modify workspace records.
            </p>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div
          role="status"
          className="flex justify-center py-16"
        >
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />

          <span className="sr-only">
            Loading dashboard statistics
          </span>
        </div>
      )}

      {/* Error State */}
      {isError && (
        <div
          role="alert"
          className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <p className="text-sm text-red-700">
            Some dashboard information could not
            be loaded. Please try again.
          </p>

          <Button
            variant="outline"
            onClick={() => void refetch()}
          >
            Retry
          </Button>
        </div>
      )}

      {!isLoading && !isError && (
        <>
          {/* Statistics */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
              <StatCard
                key={card.title}
                title={card.title}
                value={card.value}
                icon={card.icon}
              />
            ))}
          </div>

          {/* Progress */}
          <Card>
            <CardHeader>
              <CardTitle>
                {isMember
                  ? "My task progress"
                  : "Workspace task progress"}
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span>
                  {stats.completedTasks} of{" "}
                  {stats.totalTasks} tasks completed
                </span>

                <span className="font-semibold">
                  {stats.completionPercentage}%
                </span>
              </div>

              <div
                role="progressbar"
                aria-label="Task completion"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={
                  stats.completionPercentage
                }
                className="h-3 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className="h-full rounded-full bg-blue-600 transition-all"
                  style={{
                    width: `${stats.completionPercentage}%`,
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  {
                    label: "To do",
                    value: stats.todoTasks,
                  },
                  {
                    label: "In progress",
                    value: stats.inProgressTasks,
                  },
                  {
                    label: "In review",
                    value: stats.inReviewTasks,
                  },
                  {
                    label: "Completed",
                    value: stats.completedTasks,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg bg-muted/50 p-3"
                  >
                    <p className="text-xs text-muted-foreground">
                      {item.label}
                    </p>

                    <p className="mt-1 text-xl font-semibold">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Urgent Tasks */}
          {stats.urgentTasks > 0 && (
            <div className="flex items-center gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4 text-orange-800">
              <CircleAlert className="h-5 w-5 shrink-0" />

              <p className="text-sm font-medium">
                {stats.urgentTasks} unfinished urgent
                task(s) require attention.
              </p>
            </div>
          )}

          <div className="grid gap-6 xl:grid-cols-2">
            {/* Upcoming Tasks */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-3">
                <CardTitle>
                  {isMember
                    ? "My upcoming tasks"
                    : "Upcoming tasks"}
                </CardTitle>

                <Link
                  href="/tasks"
                  className="flex items-center gap-1 text-sm font-medium text-blue-600"
                >
                  View tasks

                  <ArrowRight className="h-4 w-4" />
                </Link>
              </CardHeader>

              <CardContent className="space-y-3">
                {upcomingTasks.length === 0 && (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    No unfinished tasks.
                  </p>
                )}

                {upcomingTasks.map((task) => (
                  <div
                    key={task.id}
                    className="space-y-3 rounded-lg border p-3"
                  >
                    <p className="break-words text-sm font-medium">
                      {task.title}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      <TaskPriorityBadge
                        priority={task.priority}
                      />

                      <TaskStatusBadge
                        status={task.status}
                      />
                    </div>

                    <p className="text-xs text-muted-foreground">
                      Due:{" "}
                      {task.dueDate
                        ? task.dueDate.slice(0, 10)
                        : "Not specified"}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Recent Projects */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-3">
                <CardTitle>
                  Recent projects
                </CardTitle>

                <Link
                  href="/projects"
                  className="flex items-center gap-1 text-sm font-medium text-blue-600"
                >
                  View projects

                  <ArrowRight className="h-4 w-4" />
                </Link>
              </CardHeader>

              <CardContent className="space-y-3">
                {projects.length === 0 && (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    No projects available.
                  </p>
                )}

                {projects.slice(0, 5).map((project) => (
                  <div
                    key={project.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium">
                        {project.name}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {project._count?.tasks ?? 0} tasks
                      </p>
                    </div>

                    <ProjectStatusBadge
                      status={project.status}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* Role Capabilities */}
      <Card>
        <CardHeader>
          <CardTitle>
            Your workspace permissions
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2">
            {config.capabilities.map(
              (capability) => (
                <div
                  key={capability}
                  className="flex items-center gap-2 text-sm"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />

                  {capability}
                </div>
              )
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}