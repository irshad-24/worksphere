"use client";

import {
  ShieldCheck,
  Users,
  UserCheck,
  Building2,
  FolderKanban,
  ListTodo,
  CheckCircle2,
  RefreshCw,
  Loader2,
} from "lucide-react";

import {
  useQueryClient,
} from "@tanstack/react-query";

import {
  Button,
} from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  RoleBadge,
} from "@/components/shared/role-badge";

import {
  StatCard,
} from "@/features/dashboard/stat-card";

import {
  AdminUsersTable,
} from "@/features/admin/admin-users-table";

import {
  AdminOrganizationsTable,
} from "@/features/admin/admin-organizations-table";

import {
  useAdminStats,
} from "@/hooks/use-admin";

import {
  useAuthStore,
} from "@/store/auth-store";

import {
  getApiErrorMessage,
} from "@/lib/api-error";

export default function AdminPage() {
  const queryClient = useQueryClient();

  const user = useAuthStore(
    (state) => state.user
  );

  const {
    data: stats,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = useAdminStats();

  async function refreshDashboard() {
    await queryClient.invalidateQueries({
      queryKey: [
        "admin",
        user?.id,
      ],
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-purple-100 p-4 text-purple-700">
            <ShieldCheck className="h-8 w-8" />
          </div>

          <div>
            <h1 className="text-3xl font-bold">
              Platform Administration
            </h1>

            <p className="mt-1 text-muted-foreground">
              Monitor WorkSphere users,
              organizations and platform activity.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <RoleBadge role="PLATFORM_ADMIN" />

          <Button
            variant="outline"
            disabled={isFetching}
            onClick={() =>
              void refreshDashboard()
            }
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${
                isFetching
                  ? "animate-spin"
                  : ""
              }`}
            />

            Refresh
          </Button>
        </div>
      </div>

      {/* Loading State */}

      {isLoading && (
        <div
          role="status"
          className="flex justify-center py-16"
        >
          <Loader2 className="h-8 w-8 animate-spin text-purple-600" />

          <span className="sr-only">
            Loading platform statistics
          </span>
        </div>
      )}

      {/* Error State */}

      {isError && (
        <Card>
          <CardContent className="space-y-3 p-5">
            <p
              role="alert"
              className="text-sm text-red-600"
            >
              {getApiErrorMessage(error)}
            </p>

            <Button
              variant="outline"
              onClick={() => void refetch()}
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Platform Statistics */}

      {!isLoading && !isError && stats && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Total users"
              value={stats.totalUsers}
              description="Registered platform accounts"
              icon={Users}
              colorClassName="bg-purple-100 text-purple-700"
            />

            <StatCard
              title="Active users"
              value={stats.activeUsers}
              description={`${stats.inactiveUsers} inactive accounts`}
              icon={UserCheck}
              colorClassName="bg-green-100 text-green-700"
            />

            <StatCard
              title="Organizations"
              value={stats.totalOrganizations}
              description="Registered workspaces"
              icon={Building2}
              colorClassName="bg-blue-100 text-blue-700"
            />

            <StatCard
              title="Total projects"
              value={stats.totalProjects}
              description={`${stats.activeProjects} active projects`}
              icon={FolderKanban}
              colorClassName="bg-cyan-100 text-cyan-700"
            />

            <StatCard
              title="Total tasks"
              value={stats.totalTasks}
              description={`${stats.pendingTasks} unfinished tasks`}
              icon={ListTodo}
              colorClassName="bg-orange-100 text-orange-700"
            />

            <StatCard
              title="Completed tasks"
              value={stats.completedTasks}
              description={`${stats.taskCompletionPercentage}% completion`}
              icon={CheckCircle2}
              colorClassName="bg-green-100 text-green-700"
            />
          </div>

          {/* Platform Progress */}

          <Card>
            <CardHeader>
              <CardTitle>
                Platform task completion
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span>
                  {stats.completedTasks} of{" "}
                  {stats.totalTasks} tasks completed
                </span>

                <span className="font-semibold">
                  {stats.taskCompletionPercentage}%
                </span>
              </div>

              <div
                role="progressbar"
                aria-label="Platform task completion"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={
                  stats.taskCompletionPercentage
                }
                className="h-3 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className="h-full rounded-full bg-purple-600 transition-all"
                  style={{
                    width: `${stats.taskCompletionPercentage}%`,
                  }}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg bg-muted/50 p-4">
                  <p className="text-sm text-muted-foreground">
                    Total memberships
                  </p>

                  <p className="mt-2 text-2xl font-bold">
                    {stats.totalMemberships}
                  </p>
                </div>

                <div className="rounded-lg bg-muted/50 p-4">
                  <p className="text-sm text-muted-foreground">
                    Platform administrators
                  </p>

                  <p className="mt-2 text-2xl font-bold">
                    {stats.totalPlatformAdmins}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Users */}

      <AdminUsersTable />

      {/* Organizations */}

      <AdminOrganizationsTable />
    </div>
  );
}