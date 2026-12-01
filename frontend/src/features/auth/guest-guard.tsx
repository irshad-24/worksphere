"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";

export function GuestGuard({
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
    if (isInitialized && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isInitialized, isAuthenticated, router]);

  if (!isInitialized || isAuthenticated) {
    return (
      <div
        className="flex items-center justify-center py-12"
        role="status"
      >
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <span className="sr-only">
          Checking your session
        </span>
      </div>
    );
  }

  return <>{children}</>;
}