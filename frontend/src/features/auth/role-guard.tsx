"use client";

import type { ReactNode } from "react";

import { Loader2 } from "lucide-react";

import { useAuthStore } from "@/store/auth-store";
import { useOrganizations } from "@/hooks/use-organizations";

import { AccessDenied } from "@/components/shared/access-denied";

import type {
  Role,
  PlatformRole,
} from "@/types";

interface RoleGuardProps {
  children: ReactNode;

  allowedRoles?: Role[];

  allowedPlatformRoles?: PlatformRole[];
}

export function RoleGuard({
  children,
  allowedRoles,
  allowedPlatformRoles,
}: RoleGuardProps) {
  const user = useAuthStore(
    (state) => state.user
  );

  const isInitialized = useAuthStore(
    (state) => state.isInitialized
  );

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const {
    activeRole,
    isLoading,
    isError,
    refetch,
  } = useOrganizations();

  const requiresOrganizationRole =
    allowedRoles !== undefined;

  if (
    !isInitialized ||
    (requiresOrganizationRole && isLoading)
  ) {
    return (
      <div
        role="status"
        className="flex min-h-64 items-center justify-center"
      >
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />

        <span className="sr-only">
          Checking permissions
        </span>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <AccessDenied
        title="Authentication required"
        description="Please sign in to access this page."
        backHref="/login"
        backLabel="Go to login"
      />
    );
  }

  if (requiresOrganizationRole && isError) {
    return (
      <div
        role="alert"
        className="space-y-3 rounded-xl border p-6"
      >
        <p>
          Unable to verify workspace permissions.
        </p>

        <button
          type="button"
          className="rounded-lg bg-blue-600 px-4 py-2 text-white"
          onClick={() => void refetch()}
        >
          Retry
        </button>
      </div>
    );
  }

  const hasPlatformPermission =
    allowedPlatformRoles === undefined ||
    allowedPlatformRoles.includes(
      user.platformRole
    );

  const hasOrganizationPermission =
    allowedRoles === undefined ||
    (
      activeRole !== null &&
      allowedRoles.includes(activeRole)
    );

  if (
    !hasPlatformPermission ||
    !hasOrganizationPermission
  ) {
    return <AccessDenied />;
  }

  return <>{children}</>;
}