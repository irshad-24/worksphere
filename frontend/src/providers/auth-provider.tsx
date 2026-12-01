"use client";

import { useEffect, type ReactNode } from "react";
import { refreshSession } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const isInitialized = useAuthStore(
    (state) => state.isInitialized
  );

  useEffect(() => {
    if (isInitialized) return;

    void refreshSession().catch(() => {
      // No valid session. User must log in.
    });
  }, [isInitialized]);

  return <>{children}</>;
}