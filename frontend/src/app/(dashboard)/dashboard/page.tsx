"use client";

import { useEffect } from "react";

import Link from "next/link";

import {
  useRouter,
} from "next/navigation";

import {
  Building2,
  Loader2,
  ArrowRight,
} from "lucide-react";

import {
  Button,
} from "@/components/ui/button";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import {
  useRole,
} from "@/hooks/use-role";

import {
  useOrganizations,
} from "@/hooks/use-organizations";

import {
  WorkspaceDashboard,
} from "@/features/dashboard/workspace-dashboard";

export default function DashboardPage() {
  const router = useRouter();

  const {
    organizationRole,
    isPlatformAdmin,
  } = useRole();

  const {
    memberships,
    isLoading,
    isError,
    refetch,
  } = useOrganizations();

  useEffect(() => {
    if (isPlatformAdmin) {
      router.replace("/admin");
    }
  }, [
    isPlatformAdmin,
    router,
  ]);

  if (isPlatformAdmin) {
    return (
      <div
        role="status"
        className="flex justify-center py-20"
      >
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />

        <span className="sr-only">
          Opening administration dashboard
        </span>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div
        role="status"
        className="flex justify-center py-20"
      >
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />

        <span className="sr-only">
          Loading workspace dashboard
        </span>
      </div>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="space-y-3 p-6">
          <p
            role="alert"
            className="text-sm text-red-600"
          >
            Unable to load your workspace.
          </p>

          <Button
            variant="outline"
            onClick={() => void refetch()}
          >
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (memberships.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
          <div className="rounded-2xl bg-blue-100 p-4 text-blue-600">
            <Building2 className="h-10 w-10" />
          </div>

          <h1 className="text-2xl font-bold">
            Welcome to WorkSphere
          </h1>

          <p className="max-w-md text-muted-foreground">
            Create an organization to start
            managing projects, tasks and teams
            in your own workspace.
          </p>

          <Link
            href="/organizations"
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700"
          >
            Go to organizations

            <ArrowRight className="h-4 w-4" />
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (organizationRole) {
    return <WorkspaceDashboard />;
  }

  return null;
}