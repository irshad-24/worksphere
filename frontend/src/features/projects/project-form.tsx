"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  projectSchema,
  projectStatuses,
  type ProjectFormInput,
} from "@/validators/project.validator";

import { projectService } from "@/services/project.service";
import { getApiErrorMessage } from "@/lib/api-error";
import { useAuthStore } from "@/store/auth-store";

import type { Project, ProjectStatus } from "@/types";

export function ProjectForm({
  organizationId,
  project,
  onSuccess,
}: {
  organizationId: string;
  project?: Project;
  onSuccess?: () => void;
}) {
  const queryClient = useQueryClient();

  const user = useAuthStore((state) => state.user);

  const [serverError, setServerError] = useState("");

  const isEditing = !!project;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormInput>({
    resolver: zodResolver(projectSchema),

    defaultValues: {
      name: project?.name ?? "",
      description: project?.description ?? "",
      status: project?.status ?? "PLANNED",
      startDate: project?.startDate?.slice(0, 10) ?? "",
      endDate: project?.endDate?.slice(0, 10) ?? "",
    },
  });

  async function onSubmit(data: ProjectFormInput) {
    setServerError("");

    const input = {
      name: data.name,
      description: data.description,
      status: data.status,
      startDate: data.startDate || undefined,
      endDate: data.endDate || undefined,
    };

    try {
      if (project) {
        await projectService.updateProject(
          organizationId,
          project.id,
          input
        );
      } else {
        await projectService.createProject(
          organizationId,
          input
        );
      }

      await queryClient.invalidateQueries({
        queryKey: [
          "projects",
          user?.id,
          organizationId,
        ],
      });

      toast.success(
        isEditing
          ? "Project updated successfully"
          : "Project created successfully"
      );

      onSuccess?.();
    } catch (error) {
      setServerError(getApiErrorMessage(error));
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
      noValidate
    >
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="project-name">
          Project name
        </Label>

        <Input
          id="project-name"
          placeholder="e.g. AI Workflow Automation"
          disabled={isSubmitting}
          aria-invalid={!!errors.name}
          aria-describedby={
            errors.name ? "project-name-error" : undefined
          }
          {...register("name")}
        />

        {errors.name && (
          <p
            id="project-name-error"
            className="text-sm text-red-600"
          >
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="project-description">
          Description
        </Label>

        <Textarea
          id="project-description"
          placeholder="Describe the project objectives..."
          rows={4}
          disabled={isSubmitting}
          aria-invalid={!!errors.description}
          aria-describedby={
            errors.description
              ? "project-description-error"
              : undefined
          }
          {...register("description")}
        />

        {errors.description && (
          <p
            id="project-description-error"
            className="text-sm text-red-600"
          >
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="project-status">
          Project status
        </Label>

        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <Select
              value={field.value}
              onValueChange={(value) =>
                field.onChange(value as ProjectStatus)
              }
              disabled={isSubmitting}
            >
              <SelectTrigger
                id="project-status"
                className="w-full"
                aria-invalid={!!errors.status}
              >
                <SelectValue placeholder="Select status" />
              </SelectTrigger>

              <SelectContent>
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
          )}
        />

        {errors.status && (
          <p className="text-sm text-red-600">
            {errors.status.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="project-start-date">
            Start date
          </Label>

          <Input
            id="project-start-date"
            type="date"
            disabled={isSubmitting}
            aria-invalid={!!errors.startDate}
            aria-describedby={
              errors.startDate
                ? "start-date-error"
                : undefined
            }
            {...register("startDate")}
          />

          {errors.startDate && (
            <p
              id="start-date-error"
              className="text-sm text-red-600"
            >
              {errors.startDate.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="project-end-date">
            End date
          </Label>

          <Input
            id="project-end-date"
            type="date"
            disabled={isSubmitting}
            aria-invalid={!!errors.endDate}
            aria-describedby={
              errors.endDate
                ? "end-date-error"
                : undefined
            }
            {...register("endDate")}
          />

          {errors.endDate && (
            <p
              id="end-date-error"
              className="text-sm text-red-600"
            >
              {errors.endDate.message}
            </p>
          )}
        </div>
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        )}

        {isSubmitting
          ? "Saving..."
          : isEditing
            ? "Save changes"
            : "Create project"}
      </Button>
    </form>
  );
}