"use client";

import { useState } from "react";

import {
  Building2,
  Plus,
  CheckCircle2,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";

import { CreateOrganizationForm } from "@/features/organizations/create-organization-form";
import { OrganizationActions } from "@/features/organizations/organization-actions";

import { useOrganizations } from "@/hooks/use-organizations";
import { useOrganizationStore } from "@/store/organization-store";

export default function OrganizationsPage() {
  const [dialogOpen, setDialogOpen] = useState(false);

  const {
    memberships,
    activeMembership,
    isLoading,
    isError,
    refetch,
  } = useOrganizations();

  const setActiveOrganization = useOrganizationStore(
    (state) => state.setActiveOrganization
  );

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">
            Organizations
          </h1>

          <p className="text-muted-foreground">
            Manage and switch between your workspaces.
          </p>
        </div>

        {/* Create Organization Dialog */}
        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
        >
          <DialogTrigger asChild>
            <Button className="bg-blue-600 text-white hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" />
              Create organization
            </Button>
          </DialogTrigger>

          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                Create organization
              </DialogTitle>

              <DialogDescription>
                Set up a new workspace for your team.
              </DialogDescription>
            </DialogHeader>

            <CreateOrganizationForm
              onSuccess={() => setDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div
          role="status"
          className="flex items-center justify-center py-16"
        >
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />

          <span className="sr-only">
            Loading organizations
          </span>
        </div>
      )}

      {/* Error State */}
      {isError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
        >
          Unable to load organizations.

          <Button
            variant="ghost"
            onClick={() => void refetch()}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading &&
        !isError &&
        memberships.length === 0 && (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
              <Building2 className="h-12 w-12 text-blue-600" />

              <h2 className="text-xl font-semibold">
                No organizations yet
              </h2>

              <p className="text-muted-foreground">
                Create your first workspace to get started.
              </p>

              <Button onClick={() => setDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create organization
              </Button>
            </CardContent>
          </Card>
        )}

      {/* Organization Cards */}
      {!isLoading &&
        !isError &&
        memberships.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {memberships.map((membership) => {
              const isActive =
                activeMembership?.organizationId ===
                membership.organizationId;

              return (
                <Card key={membership.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <div className="rounded-lg bg-blue-50 p-3">
                        <Building2 className="h-6 w-6 text-blue-600" />
                      </div>

                      <Badge variant="secondary">
                        {membership.role}
                      </Badge>
                    </div>

                    <CardTitle className="mt-3 text-xl">
                      {membership.organization?.name}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Workspace:{" "}
                      {membership.organization?.slug}
                    </p>

                    {/* Members and Edit Actions */}
                    <OrganizationActions
                      membership={membership}
                    />

                    {/* Workspace Switch Button */}
                    <Button
                      variant={
                        isActive ? "secondary" : "outline"
                      }
                      className="w-full"
                      disabled={isActive}
                      onClick={() =>
                        setActiveOrganization(
                          membership.organizationId
                        )
                      }
                    >
                      {isActive ? (
                        <>
                          <CheckCircle2 className="mr-2 h-4 w-4 text-green-600" />
                          Active workspace
                        </>
                      ) : (
                        "Switch workspace"
                      )}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
    </div>
  );
}