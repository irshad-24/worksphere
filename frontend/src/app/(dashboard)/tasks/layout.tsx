import type { ReactNode } from "react";

import {
  RoleGuard,
} from "@/features/auth/role-guard";

export default function TasksLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard
      allowedRoles={[
        "OWNER",
        "MANAGER",
        "MEMBER",
        "AUDITOR",
      ]}
    >
      {children}
    </RoleGuard>
  );
}