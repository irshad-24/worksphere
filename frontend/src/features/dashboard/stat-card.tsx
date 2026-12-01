import type { LucideIcon } from "lucide-react";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

interface StatCardProps {
  title: string;
  value: number | string;
  description?: string;
  icon: LucideIcon;
  colorClassName?: string;
}

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  colorClassName =
    "bg-blue-100 text-blue-600",
}: StatCardProps) {
  return (
    <Card className="shadow-sm">
      <CardContent className="space-y-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-muted-foreground">
            {title}
          </p>

          <div
            className={`rounded-lg p-2.5 ${colorClassName}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>

        <div>
          <p className="text-3xl font-bold tracking-tight">
            {value}
          </p>

          {description && (
            <p className="mt-2 text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}