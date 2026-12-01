import { Badge } from "@/components/ui/badge";
import type { ProjectStatus } from "@/types";

const statusConfig: Record<
  ProjectStatus,
  { label: string; className: string }
> = {
  PLANNED: {
    label: "Planned",
    className: "bg-slate-100 text-slate-700",
  },

  ACTIVE: {
    label: "Active",
    className: "bg-blue-100 text-blue-700",
  },

  ON_HOLD: {
    label: "On hold",
    className: "bg-amber-100 text-amber-700",
  },

  COMPLETED: {
    label: "Completed",
    className: "bg-green-100 text-green-700",
  },

  CANCELLED: {
    label: "Cancelled",
    className: "bg-red-100 text-red-700",
  },
};

export function ProjectStatusBadge({
  status,
}: {
  status: ProjectStatus;
}) {
  const config = statusConfig[status];

  return (
    <Badge
      variant="outline"
      className={config.className}
    >
      {config.label}
    </Badge>
  );
}