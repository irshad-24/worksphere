"use client";

import { useState } from "react";
import Link from "next/link";

import {
  FolderKanban,
  Plus,
  Search,
  Loader2,
  Building2,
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

import { ProjectForm } from "@/features/projects/project-form";
import { ProjectCard } from "@/features/projects/project-card";

import { useProjects } from "@/hooks/use-projects";
import { canManageProjects } from "@/lib/permissions";
import { projectStatuses } from "@/validators/project.validator";
import { getApiErrorMessage } from "@/lib/api-error";

export default function ProjectsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);

  const {
    projects,
    organizationId,
    activeOrganization,
    activeRole,
    isOrganizationLoading,
    isOrganizationError,
    refetchOrganizations,
    isLoading,
    isError,
    error,
    refetch,
  } = useProjects();

  const canCreate = canManageProjects(activeRole);

  const filteredProjects = projects.filter((project) => {
    const searchTerm = search.trim().toLowerCase();

    const matchesSearch =
      project.name.toLowerCase().includes(searchTerm) ||
      (project.description ?? "")
        .toLowerCase()
        .includes(searchTerm);

    const matchesStatus =
      statusFilter === "ALL" ||
      project.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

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
      <div role="alert" className="space-y-4">
        <p>Unable to load your organizations.</p>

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
            Create or select an organization to manage projects.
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

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">
            Projects
          </h1>

          <p className="text-muted-foreground">
            Manage projects in {activeOrganization?.name}.
          </p>
        </div>

        {canCreate && (
          <Dialog
            key={organizationId}
            open={dialogOpen}
            onOpenChange={setDialogOpen}
          >
            <DialogTrigger asChild>
              <Button className="bg-blue-600 text-white hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" />
                Create project
              </Button>
            </DialogTrigger>

            <DialogContent className="max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create project</DialogTitle>

                <DialogDescription>
                  Set up a new project in your workspace.
                </DialogDescription>
              </DialogHeader>

              <ProjectForm
                organizationId={organizationId}
                onSuccess={() => setDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Project Statistics */}
      {!isLoading && !isError && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total projects",
              value: projects.length,
            },
            {
              label: "Active",
              value: projects.filter(
                (p) => p.status === "ACTIVE"
              ).length,
            },
            {
              label: "Completed",
              value: projects.filter(
                (p) => p.status === "COMPLETED"
              ).length,
            },
            {
              label: "On hold",
              value: projects.filter(
                (p) => p.status === "ON_HOLD"
              ).length,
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
      )}

      {/* Search and Filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            placeholder="Search projects..."
            aria-label="Search projects"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            className="pl-10"
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={setStatusFilter}
        >
          <SelectTrigger
            className="w-full sm:w-48"
            aria-label="Filter projects by status"
          >
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="ALL">
              All statuses
            </SelectItem>

            {projectStatuses.map((status) => (
              <SelectItem
                key={status}
                value={status}
              >
                {status.replaceAll("_", " ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div
          role="status"
          className="flex justify-center py-16"
        >
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />

          <span className="sr-only">
            Loading projects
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

      {/* Empty State */}
      {!isLoading &&
        !isError &&
        filteredProjects.length === 0 && (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
              <FolderKanban className="h-12 w-12 text-blue-600" />

              <h2 className="text-xl font-semibold">
                {projects.length === 0
                  ? "No projects yet"
                  : "No matching projects"}
              </h2>

              <p className="text-muted-foreground">
                {projects.length === 0
                  ? "Projects created in this workspace will appear here."
                  : "Try changing your search or status filter."}
              </p>

              {projects.length === 0 && canCreate && (
                <Button
                  onClick={() => setDialogOpen(true)}
                >
                  Create project
                </Button>
              )}

              {projects.length > 0 && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("ALL");
                  }}
                >
                  Clear filters
                </Button>
              )}
            </CardContent>
          </Card>
        )}

      {/* Project Cards */}
      {!isLoading && !isError && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              role={activeRole}
            />
          ))}
        </div>
      )}
    </div>
  );
}