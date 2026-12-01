"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import axios from "axios";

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
  taskSchema,
  taskStatuses,
  taskPriorities,
  type TaskFormInput,
} from "@/validators/task.validator";

import { useTaskMutations } from "@/hooks/use-task-mutations";
import { useOrganizationMembers } from "@/hooks/use-organization-members";
import { getApiErrorMessage } from "@/lib/api-error";

import type { Task } from "@/types";

interface TaskFormProps {
  organizationId: string;
  projectId: string;
  tasks: Task[];
  task?: Task;
  onSuccess?: () => void;
}

export function TaskForm({
  organizationId,
  projectId,
  tasks,
  task,
  onSuccess,
}: TaskFormProps) {
  const [serverError, setServerError] = useState("");
  const [hasConflict, setHasConflict] = useState(false);

  // Preserve the version originally loaded by the form.
  const [originalVersion] = useState(task?.version);

  const {
    createTask,
    updateTask,
  } = useTaskMutations(
    organizationId,
    projectId
  );

  const {
    members,
    isLoading: isMembersLoading,
    isError: isMembersError,
    refetch: refetchMembers,
  } = useOrganizationMembers(organizationId);

  const isEditing = !!task;

  const {
    register,
    control,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<TaskFormInput>({
    resolver: zodResolver(taskSchema),

    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      status: task?.status ?? "TODO",
      priority: task?.priority ?? "MEDIUM",
      assigneeId: task?.assigneeId ?? "",
      dueDate: task?.dueDate?.slice(0, 10) ?? "",
      parentTaskId: task?.parentTaskId ?? "",
    },
  });

  async function onSubmit(data: TaskFormInput) {
    setServerError("");

    if (hasConflict) {
      return;
    }

    // Prevent clearing an existing due date.
    if (task?.dueDate && !data.dueDate) {
      setServerError(
        "Existing due dates cannot be cleared."
      );

      return;
    }

    // Prevent clearing an existing assignee.
    if (task?.assigneeId && !data.assigneeId) {
      setServerError(
        "Existing task assignments cannot be cleared."
      );

      return;
    }

    const input = {
      title: data.title,
      description: data.description,
      status: data.status,
      priority: data.priority,
      assigneeId: data.assigneeId || undefined,
      dueDate: data.dueDate || undefined,
      parentTaskId: data.parentTaskId || undefined,
    };

    try {
      if (task && originalVersion !== undefined) {
        await updateTask.mutateAsync({
          taskId: task.id,
          input: {
            ...input,
            version: originalVersion,
          },
        });
      } else {
        await createTask.mutateAsync(input);
      }

      onSuccess?.();
    } catch (error) {
      if (
        axios.isAxiosError(error) &&
        error.response?.status === 409
      ) {
        setHasConflict(true);

        setServerError(
          "This task has changed since you opened it. " +
          "Close this form and reopen the task to review " +
          "the latest information."
        );

        return;
      }

      setServerError(getApiErrorMessage(error));
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
      noValidate
    >
      {/* Server Error */}
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      {/* Task Title */}
      <div className="space-y-2">
        <Label htmlFor="task-title">
          Task title
        </Label>

        <Input
          id="task-title"
          placeholder="e.g. Develop authentication module"
          disabled={isSubmitting}
          aria-invalid={!!errors.title}
          aria-describedby={
            errors.title ? "task-title-error" : undefined
          }
          {...register("title")}
        />

        {errors.title && (
          <p
            id="task-title-error"
            className="text-sm text-red-600"
          >
            {errors.title.message}
          </p>
        )}
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="task-description">
          Description
        </Label>

        <Textarea
          id="task-description"
          placeholder="Describe the task requirements..."
          rows={4}
          disabled={isSubmitting}
          aria-invalid={!!errors.description}
          aria-describedby={
            errors.description
              ? "task-description-error"
              : undefined
          }
          {...register("description")}
        />

        {errors.description && (
          <p
            id="task-description-error"
            className="text-sm text-red-600"
          >
            {errors.description.message}
          </p>
        )}
      </div>

      {/* Status and Priority */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="task-status">
            Status
          </Label>

          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={field.onChange}
                disabled={isSubmitting}
              >
                <SelectTrigger
                  id="task-status"
                  className="w-full"
                  aria-invalid={!!errors.status}
                >
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  {taskStatuses.map((status) => (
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

        <div className="space-y-2">
          <Label htmlFor="task-priority">
            Priority
          </Label>

          <Controller
            name="priority"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={field.onChange}
                disabled={isSubmitting}
              >
                <SelectTrigger
                  id="task-priority"
                  className="w-full"
                  aria-invalid={!!errors.priority}
                >
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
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
            )}
          />

          {errors.priority && (
            <p className="text-sm text-red-600">
              {errors.priority.message}
            </p>
          )}
        </div>
      </div>

      {/* Assignee */}
      <div className="space-y-2">
        <Label htmlFor="task-assignee">
          Assign to
        </Label>

        <Controller
          name="assigneeId"
          control={control}
          render={({ field }) => (
            <Select
              value={field.value || "UNASSIGNED"}
              onValueChange={(value) =>
                field.onChange(
                  value === "UNASSIGNED" ? "" : value
                )
              }
              disabled={
                isSubmitting ||
                isMembersLoading ||
                isMembersError
              }
            >
              <SelectTrigger
                id="task-assignee"
                className="w-full"
                aria-invalid={!!errors.assigneeId}
              >
                <SelectValue
                  placeholder="Select member"
                />
              </SelectTrigger>

              <SelectContent>
                <SelectItem
                  value="UNASSIGNED"
                  disabled={!!task?.assigneeId}
                >
                  Unassigned
                </SelectItem>

                {members.map((member) => (
                  <SelectItem
                    key={member.id}
                    value={member.id}
                  >
                    {member.user?.name ?? "Unknown user"}
                    {" — "}
                    {member.role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />

        {isMembersLoading && (
          <p className="text-xs text-muted-foreground">
            Loading organization members...
          </p>
        )}

        {isMembersError && (
          <div className="space-y-2">
            <p className="text-sm text-red-600">
              Unable to load members.
            </p>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refetchMembers()}
            >
              Retry
            </Button>
          </div>
        )}

        {errors.assigneeId && (
          <p className="text-sm text-red-600">
            {errors.assigneeId.message}
          </p>
        )}
      </div>

      {/* Due Date */}
      <div className="space-y-2">
        <Label htmlFor="task-due-date">
          Due date
        </Label>

        <Input
          id="task-due-date"
          type="date"
          required={!!task?.dueDate}
          disabled={isSubmitting}
          aria-invalid={!!errors.dueDate}
          aria-describedby={
            errors.dueDate
              ? "task-due-date-error"
              : undefined
          }
          {...register("dueDate")}
        />

        {errors.dueDate && (
          <p
            id="task-due-date-error"
            className="text-sm text-red-600"
          >
            {errors.dueDate.message}
          </p>
        )}

        {task?.dueDate && (
          <p className="text-xs text-muted-foreground">
            Existing due dates can be changed but not
            removed through the current API.
          </p>
        )}
      </div>

      {/* Parent Task */}
      {!isEditing && (
        <div className="space-y-2">
          <Label htmlFor="task-parent">
            Parent task (optional)
          </Label>

          <Controller
            name="parentTaskId"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value || "NONE"}
                onValueChange={(value) =>
                  field.onChange(
                    value === "NONE" ? "" : value
                  )
                }
                disabled={isSubmitting}
              >
                <SelectTrigger
                  id="task-parent"
                  className="w-full"
                  aria-invalid={!!errors.parentTaskId}
                >
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="NONE">
                    No parent task
                  </SelectItem>

                  {tasks
                    .filter((item) => !item.parentTaskId)
                    .map((item) => (
                      <SelectItem
                        key={item.id}
                        value={item.id}
                      >
                        {item.title}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            )}
          />

          {errors.parentTaskId && (
            <p className="text-sm text-red-600">
              {errors.parentTaskId.message}
            </p>
          )}
        </div>
      )}

      {/* Task Version */}
      {isEditing && (
        <p className="text-xs text-muted-foreground">
          Editing task version: {originalVersion}
        </p>
      )}

      {/* Submit Button */}
      <Button
        type="submit"
        className="w-full"
        disabled={
          isSubmitting ||
          hasConflict ||
          isMembersLoading ||
          isMembersError
        }
      >
        {isSubmitting && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        )}

        {isSubmitting
          ? "Saving..."
          : isEditing
            ? "Save changes"
            : "Create task"}
      </Button>
    </form>
  );
}