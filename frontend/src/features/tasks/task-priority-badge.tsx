import { Badge } from "@/components/ui/badge";
import type { Priority } from "@/types";

const priorityConfig: Record<
  Priority,
  { label: string; className: string }
> = {
  LOW: {
    label: "Low",
    className: "bg-slate-100 text-slate-700",
  },

  MEDIUM: {
    label: "Medium",
    className: "bg-blue-100 text-blue-700",
  },

  HIGH: {
    label: "High",
    className: "bg-orange-100 text-orange-700",
  },

  URGENT: {
    label: "Urgent",
    className: "bg-red-100 text-red-700",
  },
};

export function TaskPriorityBadge({
  priority,
}: {
  priority: Priority;
}) {
  const config = priorityConfig[priority];

  return (
    <Badge
      variant="outline"
      className={config.className}
    >
      {config.label}
    </Badge>
  );
}