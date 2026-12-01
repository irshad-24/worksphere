"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

import {
  Plus,
  Search,
  Loader2,
  Building2,
  FolderKanban,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useProjects } from "@/hooks/use-projects";
import { useTasks } from "@/hooks/use-tasks";
import { useOrganizations } from "@/hooks/use-organizations";
import { useOrganizationMembers } from "@/hooks/use-organization-members";

import { TaskForm } from "@/features/tasks/task-form";
import { KanbanBoard } from "@/features/tasks/kanban-board";

import { canManageTasks } from "@/lib/permissions";
import { getApiErrorMessage } from "@/lib/api-error";

import {
  taskPriorities,
} from "@/validators/task.validator";

type AssignmentFilter = "ALL" | "MINE" | "UNASSIGNED";

export default function TasksPage() {
  return (
    <Suspense fallback={<div role="status" className="py-20 text-center">Loading tasks...</div>}>
      <TasksPageContent />
    </Suspense>
  );
}

function TasksPageContent() {
  const searchParams = useSearchParams();
  const {
    organizationId,
    activeOrganization,
    activeRole,
    projects,
    isOrganizationLoading,
    isOrganizationError,
    refetchOrganizations,
    isLoading: isProjectsLoading,
    isError: isProjectsError,
    refetch: refetchProjects,
  } = useProjects();

  const requestedAssignment = searchParams.get("assignment");
  const defaultAssignment: AssignmentFilter =
    requestedAssignment === "ALL" ||
    requestedAssignment === "MINE" ||
    requestedAssignment === "UNASSIGNED"
      ? requestedAssignment
      : activeRole === "MEMBER" ? "MINE" : "ALL";

  if (isOrganizationLoading) {
    return (
      <div
        role="status"
        className="flex justify-center py-20"
      >
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />

        <span className="sr-only">
          Loading workspace
        </span>
      </div>
    );
  }

  if (isOrganizationError) {
    return (
      <div role="alert" className="space-y-3">
        <p>Unable to load organizations.</p>

        <Button
          onClick={() => void refetchOrganizations()}
        >
          Retry
        </Button>
      </div>
    );
  }

  if (!organizationId) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
          <Building2 className="h-12 w-12 text-blue-600" />

          <h1 className="text-xl font-semibold">
            No active organization
          </h1>

          <p className="text-muted-foreground">
            Select an organization before managing tasks.
          </p>

          <Link
            href="/organizations"
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm text-white"
          >
            Go to organizations
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (isProjectsLoading) {
    return (
      <div
        role="status"
        className="flex justify-center py-20"
      >
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />

        <span className="sr-only">
          Loading projects
        </span>
      </div>
    );
  }

  if (isProjectsError) {
    return (
      <div role="alert" className="space-y-3">
        <p>Unable to load projects.</p>

        <Button
          onClick={() => void refetchProjects()}
        >
          Retry
        </Button>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
          <FolderKanban className="h-12 w-12 text-blue-600" />

          <h1 className="text-xl font-semibold">
            No projects available
          </h1>

          <p className="text-muted-foreground">
            A project is required before tasks can be managed.
          </p>

          <Link
            href="/projects"
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm text-white"
          >
            Go to projects
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <WorkspaceTasks
      key={`${organizationId}-${activeRole}-${defaultAssignment}`}
      organizationId={organizationId}
      organizationName={activeOrganization?.name ?? ""}
      canCreate={canManageTasks(activeRole)}
      defaultAssignment={defaultAssignment}
    />
  );
}

function WorkspaceTasks({
  organizationId,
  organizationName,
  canCreate,
  defaultAssignment,
}: {
  organizationId: string;
  organizationName: string;
  canCreate: boolean;
  defaultAssignment: AssignmentFilter;
}) {
  const [selectedProjectId, setSelectedProjectId] =
    useState("");

  const { projects } = useProjects();

  const selectedProject =
    projects.find(
      (project) => project.id === selectedProjectId
    ) ?? projects[0];

  if (!selectedProject) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">
          {defaultAssignment === "MINE" ? "My Tasks" : "Task Management"}
        </h1>

        <p className="text-muted-foreground">
          Manage and track tasks in {organizationName}.
        </p>
      </div>

      {/* Project Selector */}
      <Card>
        <CardContent className="space-y-3 p-4">
          <label
            htmlFor="task-project-selector"
            className="text-sm font-medium"
          >
            Select project
          </label>

          <Select
            value={selectedProject.id}
            onValueChange={setSelectedProjectId}
          >
            <SelectTrigger
              id="task-project-selector"
              className="w-full sm:w-96"
            >
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              {projects.map((project) => (
                <SelectItem
                  key={project.id}
                  value={project.id}
                >
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <ProjectTasks
        key={`${organizationId}-${selectedProject.id}`}
        organizationId={organizationId}
        projectId={selectedProject.id}
        canCreate={canCreate}
        defaultAssignment={defaultAssignment}
      />
    </div>
  );
}

function ProjectTasks({
  organizationId,
  projectId,
  canCreate,
  defaultAssignment,
}: {
  organizationId: string;
  projectId: string;
  canCreate: boolean;
  defaultAssignment: AssignmentFilter;
}) {
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] =
    useState("ALL");

  const [assignmentFilter, setAssignmentFilter] =
    useState<string>(defaultAssignment);

  const [dialogOpen, setDialogOpen] =
    useState(false);

  const {
    activeMembership,
    activeRole,
  } = useOrganizations();

  const {
    tasks,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useTasks(
    organizationId,
    projectId
  );

  const {
    members,
    isError: isMembersError,
    refetch: refetchMembers,
  } = useOrganizationMembers(organizationId);

  const assignmentTasks = tasks.filter((task) =>
    assignmentFilter === "ALL" ||
    (assignmentFilter === "MINE" &&
      !!activeMembership?.id &&
      task.assigneeId === activeMembership.id) ||
    (assignmentFilter === "UNASSIGNED" && !task.assigneeId)
  );

  const filteredTasks = assignmentTasks.filter((task) => {
    const term = search.trim().toLowerCase();
    const matchesSearch =
      task.title.toLowerCase().includes(term) ||
      (task.description ?? "").toLowerCase().includes(term);
    const matchesPriority =
      priorityFilter === "ALL" || task.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  const completedTasks = assignmentTasks.filter(
    (task) => task.status === "COMPLETED"
  ).length;

  const completionPercentage = assignmentTasks.length > 0
    ? Math.round((completedTasks / assignmentTasks.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Statistics */}
      {!isLoading && !isError && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Total tasks",
                value: assignmentTasks.length,
              },
              {
                label: "In progress",
                value: assignmentTasks.filter(
                  (task) =>
                    task.status === "IN_PROGRESS"
                ).length,
              },
              {
                label: "Completed",
                value: completedTasks,
              },
              {
                label: "Completion",
                value: `${completionPercentage}%`,
              },
            ].map((stat) => (
              <Card key={stat.label}>
                <CardContent className="p-5">
                  <p className="text-sm text-muted-foreground">
                    {stat.label}
                  </p>

                  <p className="mt-2 text-3xl font-bold">
                    {stat.value}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardContent className="space-y-3 p-5">
              <div className="flex justify-between text-sm">
                <span>{assignmentFilter === "MINE" ? "My task progress" : assignmentFilter === "UNASSIGNED" ? "Unassigned task progress" : "Project task progress"}</span>

                <span>
                  {completionPercentage}%
                </span>
              </div>

              <div
                role="progressbar"
                aria-label="Project task completion"
                aria-valuenow={completionPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className="h-full rounded-full bg-blue-600 transition-all"
                  style={{
                    width: `${completionPercentage}%`,
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            placeholder="Search tasks..."
            aria-label="Search tasks"
            className="pl-10"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        {/* Priority Filter */}
        <Select
          value={priorityFilter}
          onValueChange={setPriorityFilter}
        >
          <SelectTrigger
            className="w-full sm:w-40"
            aria-label="Filter by priority"
          >
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="ALL">
              All priorities
            </SelectItem>

            {taskPriorities.map((priority) => (
              <SelectItem
                key={priority}
                value={priority}
              >
                {priority}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Assignment Filter */}
        <Select
          value={assignmentFilter}
          onValueChange={setAssignmentFilter}
        >
          <SelectTrigger
            className="w-full sm:w-40"
            aria-label="Filter by assignment"
          >
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="ALL">
              All tasks
            </SelectItem>

            <SelectItem value="MINE">
              My tasks
            </SelectItem>

            <SelectItem value="UNASSIGNED">
              Unassigned
            </SelectItem>
          </SelectContent>
        </Select>

        {/* Refresh Button */}
        <Button
          variant="outline"
          disabled={isFetching}
          onClick={() => void refetch()}
          aria-label="Refresh tasks"
        >
          <RefreshCw
            className={`h-4 w-4 ${
              isFetching ? "animate-spin" : ""
            }`}
          />
        </Button>

        {/* Create Task */}
        {canCreate && (
          <Dialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
          >
            <DialogTrigger asChild>
              <Button className="bg-blue-600 text-white hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" />

                Create task
              </Button>
            </DialogTrigger>

            <DialogContent className="max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  Create task
                </DialogTitle>

                <DialogDescription>
                  Add a task or subtask to this project.
                </DialogDescription>
              </DialogHeader>

              <TaskForm
                organizationId={organizationId}
                projectId={projectId}
                tasks={tasks}
                onSuccess={() => setDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Member Loading Error */}
      {isMembersError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
        >
          <p className="text-sm text-muted-foreground">
            Member details could not be loaded.
          </p>

          <Button
            size="sm"
            variant="outline"
            onClick={() => void refetchMembers()}
          >
            Retry
          </Button>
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
            Loading tasks
          </span>
        </div>
      )}

      {/* Error State */}
      {isError && (
        <div
          role="alert"
          className="space-y-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
        >
          <p>{getApiErrorMessage(error)}</p>

          <Button
            variant="outline"
            onClick={() => void refetch()}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Empty Filter Results */}
      {!isLoading &&
        !isError &&
        tasks.length > 0 &&
        filteredTasks.length === 0 && (
          <div className="space-y-3 rounded-lg border border-dashed p-6 text-center">
            <p>No tasks match your filters.</p>

            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                setPriorityFilter("ALL");
                setAssignmentFilter(defaultAssignment);
              }}
            >
              Clear filters
            </Button>
          </div>
        )}

      {/* Kanban Board */}
      {!isLoading && !isError && (
        <KanbanBoard
          tasks={filteredTasks}
          allTasks={tasks}
          members={members}
          role={activeRole}
          membershipId={activeMembership?.id}
        />
      )}
    </div>
  );
}