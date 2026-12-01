import { Badge } from "@/components/ui/badge";

import {
  roleConfig,
  type DashboardRole,
} from "@/lib/role-config";

interface RoleBadgeProps {
  role: DashboardRole;
}

export function RoleBadge({
  role,
}: RoleBadgeProps) {
  const config = roleConfig[role];

  return (
    <Badge
      variant="outline"
      className={config.badgeClassName}
    >
      {config.label}
    </Badge>
  );
}