"use client";

import Link from "next/link";
import { Building2, Plus } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useOrganizations } from "@/hooks/use-organizations";
import { useOrganizationStore } from "@/store/organization-store";

export function OrganizationSwitcher() {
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

  if (isLoading) {
    return (
      <p className="px-3 py-2 text-sm text-muted-foreground">
        Loading organizations...
      </p>
    );
  }

  if (isError) {
    return (
      <button
        type="button"
        onClick={() => void refetch()}
        className="px-3 py-2 text-sm text-red-600"
      >
        Unable to load organizations. Retry
      </button>
    );
  }

  if (memberships.length === 0) {
    return (
      <Link
        href="/organizations"
        className="flex items-center gap-2 rounded-md border p-3 text-sm"
      >
        <Plus className="h-4 w-4" />
        Create organization
      </Link>
    );
  }

  return (
    <div className="space-y-2">
      <p className="px-1 text-xs font-medium text-muted-foreground">
        WORKSPACE
      </p>

      <Select
        value={activeMembership?.organizationId ?? ""}
        onValueChange={setActiveOrganization}
      >
        <SelectTrigger
          className="w-full"
          aria-label="Select organization"
        >
          <Building2 className="h-4 w-4 shrink-0" />
          <SelectValue placeholder="Select organization" />
        </SelectTrigger>

        <SelectContent>
          {memberships.map((membership) => (
            <SelectItem
              key={membership.organizationId}
              value={membership.organizationId}
            >
              {membership.organization?.name ??
                "Organization"}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <p className="px-1 text-xs text-muted-foreground">
        Role: {activeMembership?.role}
      </p>
    </div>
  );
}