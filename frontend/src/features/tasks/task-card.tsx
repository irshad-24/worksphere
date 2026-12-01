"use client";

import { useState } from "react";

import {
  CalendarDays,
  Pencil,
  Trash2,
  UserRound,
  GitBranch,
  ListTodo,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

import { TaskForm } from "./task-form";
import { TaskPriorityBadge } from "./task-priority-badge";
import { taskStatusConfig } from "./task-status-badge";

import { useTaskMutations } from "@/hooks/use-task-mutations";

import {
  canManageTasks,
  canDeleteTask,
  canUpdateTaskStatus,
} from "@/lib/permissions";

import { taskStatuses } from "@/validators/task.validator";

import type {
  Task,
  Role,
  Membership,
  TaskStatus,
} from "@/types";

interface TaskCardProps {
  task: Task;
  tasks: Task[];
  members: Membership[];
  role: Role | null;
  membershipId?: string;
}

export function TaskCard({
  task,
  tasks,
  members,
  role,
  membershipId,
}: TaskCardProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const {
    updateTask,
    deleteTask,
  } = useTaskMutations(
    task.organizationId,
    task.projectId
  );

  const assignee = members.find(
    (member) => member.id === task.assigneeId
  );

  const parentTask = tasks.find(
    (item) => item.id === task.parentTaskId
  );

  const subtaskCount =
    task._count?.subtasks ??
    tasks.filter(
      (item) => item.parentTaskId === task.id
    ).length;

  const isBusy =
    updateTask.isPending ||
    deleteTask.isPending;

  const canChangeStatus = canUpdateTaskStatus(
    role,
    membershipId,
    task
  );

  async function handleStatusChange(
    status: TaskStatus
  ) {
    if (
      status === task.status ||
      !canChangeStatus ||
      isBusy
    ) {
      return;
    }

    try {
      await updateTask.mutateAsync({
        taskId: task.id,
        input: {
          status,
          version: task.version,
        },
      });
    } catch {
      // The mutation hook handles error feedback.
    }
  }

  async function handleDelete() {
    try {
      await deleteTask.mutateAsync(task.id);

      setDeleteOpen(false);
    } catch {
      // Keep the dialog open if deletion fails.
    }
  }

  return (
    <Card className="gap-0 shadow-sm">
      <CardContent className="space-y-4 p-4">
        {/* Priority and Version */}
        <div className="flex items-center justify-between gap-2">
          <TaskPriorityBadge
            priority={task.priority}
          />

          <span className="text-xs text-muted-foreground">
            v{task.version}
          </span>
        </div>

        {/* Task Information */}
        <div className="space-y-2">
          <h3 className="break-words font-semibold">
            {task.title}
          </h3>

          {task.description && (
            <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">
              {task.description}
            </p>
          )}
        </div>

        {/* Parent Task */}
        {parentTask && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <GitBranch className="h-4 w-4 shrink-0" />

            <span className="truncate">
              Parent: {parentTask.title}
            </span>
          </div>
        )}

        {/* Assignee */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <UserRound className="h-4 w-4 shrink-0" />

          <span className="truncate">
            {assignee?.user?.name ??
              task.assignee?.user?.name ??
              (task.assigneeId
                ? "Assigned member"
                : "Unassigned")}
          </span>
        </div>

        {/* Due Date */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="h-4 w-4 shrink-0" />

          {task.dueDate
            ? task.dueDate.slice(0, 10)
            : "No due date"}
        </div>

        {/* Subtasks */}
        {subtaskCount > 0 && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ListTodo className="h-4 w-4" />

            {subtaskCount} subtask(s)
          </div>
        )}

        {/* Status Control */}
        {canChangeStatus && (
          <Select
            value={task.status}
            disabled={isBusy}
            onValueChange={(value) =>
              void handleStatusChange(
                value as TaskStatus
              )
            }
          >
            <SelectTrigger
              className="w-full"
              aria-label={`Change status of ${task.title}`}
            >
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              {taskStatuses.map((status) => (
                <SelectItem
                  key={status}
                  value={status}
                >
                  {taskStatusConfig[status].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* Task Actions */}
        <div className="flex flex-wrap gap-2">
          {canManageTasks(role) && (
            <Dialog
              open={editOpen}
              onOpenChange={setEditOpen}
            >
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  disabled={isBusy}
                >
                  <Pencil className="mr-2 h-3.5 w-3.5" />

                  Edit
                </Button>
              </DialogTrigger>

              <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    Edit task
                  </DialogTitle>

                  <DialogDescription>
                    Update task information and assignment.
                  </DialogDescription>
                </DialogHeader>

                <TaskForm
                  organizationId={task.organizationId}
                  projectId={task.projectId}
                  tasks={tasks}
                  task={task}
                  onSuccess={() => setEditOpen(false)}
                />
              </DialogContent>
            </Dialog>
          )}

          {canDeleteTask(role) && (
            <AlertDialog
              open={deleteOpen}
              onOpenChange={(open) => {
                if (!deleteTask.isPending) {
                  setDeleteOpen(open);
                }
              }}
            >
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isBusy}
                  aria-label={`Delete ${task.title}`}
                  className="text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>

              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Delete task?
                  </AlertDialogTitle>

                  <AlertDialogDescription>
                    This will permanently delete
                    {" "}{task.title}.
                    Tasks with dependent records may
                    not be deleted.
                  </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter>
                  <AlertDialogCancel
                    disabled={deleteTask.isPending}
                  >
                    Cancel
                  </AlertDialogCancel>

                  <Button
                    variant="destructive"
                    disabled={deleteTask.isPending}
                    onClick={() => void handleDelete()}
                  >
                    {deleteTask.isPending
                      ? "Deleting..."
                      : "Delete task"}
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