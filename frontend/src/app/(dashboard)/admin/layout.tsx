import type { ReactNode } from "react";

import { RoleGuard } from "@/features/auth/role-guard";

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard
      allowedPlatformRoles={[
        "PLATFORM_ADMIN",
      ]}
    >
      {children}
    </RoleGuard>
  );
}