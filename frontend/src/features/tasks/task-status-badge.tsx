import { Badge } from "@/components/ui/badge";
import type { TaskStatus } from "@/types";

export const taskStatusConfig: Record<
  TaskStatus,
  {
    label: string;
    className: string;
    dotClassName: string;
  }
> = {
  TODO: {
    label: "To do",
    className: "bg-slate-100 text-slate-700",
    dotClassName: "bg-slate-400",
  },

  IN_PROGRESS: {
    label: "In progress",
    className: "bg-blue-100 text-blue-700",
    dotClassName: "bg-blue-500",
  },

  IN_REVIEW: {
    label: "In review",
    className: "bg-amber-100 text-amber-700",
    dotClassName: "bg-amber-500",
  },

  COMPLETED: {
    label: "Completed",
    className: "bg-green-100 text-green-700",
    dotClassName: "bg-green-500",
  },
};

export function TaskStatusBadge({
  status,
}: {
  status: TaskStatus;
}) {
  const config = taskStatusConfig[status];

  return (
    <Badge
      variant="outline"
      className={config.className}
    >
      <span
        className={`mr-1.5 h-2 w-2 rounded-full ${config.dotClassName}`}
      />

      {config.label}
    </Badge>
  );
}