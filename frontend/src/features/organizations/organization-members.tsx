"use client";

import { useQuery } from "@tanstack/react-query";
import { Loader2, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { organizationService } from "@/services/organization.service";
import { useAuthStore } from "@/store/auth-store";
import { getApiErrorMessage } from "@/lib/api-error";

export function OrganizationMembers({
  organizationId,
}: {
  organizationId: string;
}) {
  const user = useAuthStore((state) => state.user);

  const {
    data: members = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      "organization-members",
      user?.id,
      organizationId,
    ],

    queryFn: () =>
      organizationService.getMembers(organizationId),

    enabled: !!user && !!organizationId,
  });

  if (isLoading) {
    return (
      <div
        role="status"
        className="flex justify-center py-12"
      >
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />

        <span className="sr-only">
          Loading members
        </span>
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="space-y-3 rounded-lg bg-red-50 p-4 text-red-700"
      >
        <p>{getApiErrorMessage(error)}</p>

        <Button
          variant="outline"
          onClick={() => void refetch()}
        >
          Retry
        </Button>
      </div>
    );
  }

  if (members.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-12">
        <Users className="h-10 w-10 text-muted-foreground" />

        <p className="text-muted-foreground">
          No members found.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Total members: {members.length}
      </p>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Joined</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {members.map((member) => (
              <TableRow key={member.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback className="bg-blue-100 text-blue-700">
                        {member.user?.name
                          ?.slice(0, 2)
                          .toUpperCase() ?? "U"}
                      </AvatarFallback>
                    </Avatar>

                    <div>
                      <p className="font-medium">
                        {member.user?.name ?? "Unknown user"}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {member.user?.email}
                      </p>
                    </div>
                  </div>
                </TableCell>

                <TableCell>
                  <Badge variant="secondary">
                    {member.role}
                  </Badge>
                </TableCell>

                <TableCell>
                  {new Date(
                    member.createdAt
                  ).toLocaleDateString("en-IN")}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}