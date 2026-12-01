"use client";

import { TaskCard } from "./task-card";
import { taskStatusConfig } from "./task-status-badge";
import { taskStatuses } from "@/validators/task.validator";

import type {
  Task,
  Role,
  Membership,
} from "@/types";

interface KanbanBoardProps {
  tasks: Task[];
  allTasks: Task[];
  members: Membership[];
  role: Role | null;
  membershipId?: string;
}

export function KanbanBoard({
  tasks,
  allTasks,
  members,
  role,
  membershipId,
}: KanbanBoardProps) {
  return (
    <div className="grid items-start gap-4 md:grid-cols-2 2xl:grid-cols-4">
      {taskStatuses.map((status) => {
        const columnTasks = tasks.filter(
          (task) => task.status === status
        );

        const config = taskStatusConfig[status];

        return (
          <section
            key={status}
            aria-label={`${config.label} tasks`}
            className="min-h-80 space-y-4 rounded-xl border bg-muted/40 p-3"
          >
            {/* Column Header */}
            <div className="flex items-center justify-between gap-2 px-1 py-2">
              <div className="flex items-center gap-2">
                <span
                  className={`h-3 w-3 rounded-full ${config.dotClassName}`}
                />

                <h2 className="font-semibold">
                  {config.label}
                </h2>
              </div>

              <span className="rounded-full border bg-background px-2.5 py-1 text-xs font-medium">
                {columnTasks.length}
              </span>
            </div>

            {/* Column Tasks */}
            <div className="space-y-3">
              {columnTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  tasks={allTasks}
                  members={members}
                  role={role}
                  membershipId={membershipId}
                />
              ))}

              {columnTasks.length === 0 && (
                <div className="rounded-lg border border-dashed py-10 text-center">
                  <p className="text-sm text-muted-foreground">
                    No tasks
                  </p>
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}