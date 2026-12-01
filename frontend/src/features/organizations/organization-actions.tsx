"use client";

import { useState } from "react";
import { Pencil, Users } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";

import { EditOrganizationForm } from "./edit-organization-form";
import { OrganizationMembers } from "./organization-members";

import { canEditOrganization } from "@/lib/permissions";

import type { Membership } from "@/types";

export function OrganizationActions({
  membership,
}: {
  membership: Membership;
}) {
  const [editOpen, setEditOpen] = useState(false);

  const organization = membership.organization;

  if (!organization) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Dialog>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
          >
            <Users className="mr-2 h-4 w-4" />
            Members
          </Button>
        </DialogTrigger>

        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              Organization members
            </DialogTitle>

            <DialogDescription>
              Members of {organization.name}
            </DialogDescription>
          </DialogHeader>

          <OrganizationMembers
            organizationId={organization.id}
          />
        </DialogContent>
      </Dialog>

      {canEditOrganization(membership.role) && (
        <Dialog
          open={editOpen}
          onOpenChange={setEditOpen}
        >
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
            >
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </DialogTrigger>

          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                Edit organization
              </DialogTitle>

              <DialogDescription>
                Update your workspace information.
              </DialogDescription>
            </DialogHeader>

            <EditOrganizationForm
              organization={organization}
              onSuccess={() => setEditOpen(false)}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}