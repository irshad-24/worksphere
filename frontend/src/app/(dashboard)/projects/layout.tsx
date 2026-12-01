import type { ReactNode } from "react";

import {
  RoleGuard,
} from "@/features/auth/role-guard";

export default function ProjectsLayout({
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