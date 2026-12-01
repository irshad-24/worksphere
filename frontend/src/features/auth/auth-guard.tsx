"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";

export function AuthGuard({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const isInitialized = useAuthStore(
    (state) => state.isInitialized
  );

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isInitialized, isAuthenticated, router]);

  if (!isInitialized || !isAuthenticated) {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center gap-3"
        role="status"
      >
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />

        <p className="text-sm text-muted-foreground">
          {!isInitialized
            ? "Verifying your session..."
            : "Redirecting to login..."}
        </p>
      </div>
    );
  }

  return <>{children}</>;
}