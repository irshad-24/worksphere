"use client";

import { useState } from "react";

import {
  CalendarDays,
  FolderKanban,
  ListTodo,
  Flag,
  Pencil,
  XCircle,
} from "lucide-react";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { ProjectForm } from "./project-form";
import { ProjectStatusBadge } from "./project-status-badge";

import {
  canManageProjects,
  canDeleteProject,
} from "@/lib/permissions";

import { projectService } from "@/services/project.service";
import { getApiErrorMessage } from "@/lib/api-error";
import { useAuthStore } from "@/store/auth-store";

import type { Project, Role } from "@/types";

export function ProjectCard({
  project,
  role,
}: {
  project: Project;
  role: Role | null;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  async function handleCancel() {
    setIsCancelling(true);

    try {
      await projectService.deleteProject(
        project.organizationId,
        project.id
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "projects",
          user?.id,
          project.organizationId,
        ],
      });

      toast.success("Project cancelled successfully");

      setCancelOpen(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div className="rounded-lg bg-blue-50 p-3">
            <FolderKanban className="h-6 w-6 text-blue-600" />
          </div>

          <ProjectStatusBadge status={project.status} />
        </div>

        <CardTitle className="mt-3 break-words text-xl">
          {project.name}
        </CardTitle>

        <p className="line-clamp-3 text-sm text-muted-foreground">
          {project.description || "No description provided."}
        </p>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <ListTodo className="h-4 w-4" />
              Tasks
            </div>

            <p className="mt-2 text-xl font-bold">
              {project._count?.tasks ?? "—"}
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Flag className="h-4 w-4" />
              Milestones
            </div>

            <p className="mt-2 text-xl font-bold">
              {project._count?.milestones ?? "—"}
            </p>
          </div>
        </div>

        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4" />

            Start:{" "}
            {project.startDate
              ? project.startDate.slice(0, 10)
              : "Not scheduled"}
          </div>

          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4" />

            End:{" "}
            {project.endDate
              ? project.endDate.slice(0, 10)
              : "Not scheduled"}
          </div>
        </div>

        <div className="mt-auto flex flex-wrap gap-2">
          {canManageProjects(role) && (
            <Dialog
              open={editOpen}
              onOpenChange={setEditOpen}
            >
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="flex-1"
                >
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit
                </Button>
              </DialogTrigger>

              <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Edit project</DialogTitle>

                  <DialogDescription>
                    Update project information.
                  </DialogDescription>
                </DialogHeader>

                <ProjectForm
                  organizationId={project.organizationId}
                  project={project}
                  onSuccess={() => setEditOpen(false)}
                />
              </DialogContent>
            </Dialog>
          )}

          {canDeleteProject(role) &&
            project.status !== "CANCELLED" && (
              <AlertDialog
                open={cancelOpen}
                onOpenChange={(open) => {
                  if (!isCancelling) {
                    setCancelOpen(open);
                  }
                }}
              >
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="flex-1 text-red-600"
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    Cancel
                  </Button>
                </AlertDialogTrigger>

                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Cancel project?
                    </AlertDialogTitle>

                    <AlertDialogDescription>
                      This will mark {project.name} as
                      cancelled. Existing project data will
                      remain available.
                    </AlertDialogDescription>
                  </AlertDialogHeader>

                  <AlertDialogFooter>
                    <AlertDialogCancel
                      disabled={isCancelling}
                    >
                      Keep project
                    </AlertDialogCancel>

                    <Button
                      variant="destructive"
                      disabled={isCancelling}
                      onClick={handleCancel}
                    >
                      {isCancelling
                        ? "Cancelling..."
                        : "Cancel project"}
                    </Button>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
        </div>
      </CardContent>
    </Card>
  );
}