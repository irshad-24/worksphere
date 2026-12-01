"use client";

import { useState } from "react";

import {
  Building2,
  Loader2,
} from "lucide-react";

import {
  Button,
} from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Pagination,
} from "@/components/shared/pagination";

import {
  useAdminOrganizations,
} from "@/hooks/use-admin";

export function AdminOrganizationsTable() {
  const [page, setPage] = useState(1);

  const {
    data,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useAdminOrganizations(
    page,
    10
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-purple-600" />

          Platform organizations
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {isLoading && (
          <div
            role="status"
            className="flex justify-center py-10"
          >
            <Loader2 className="h-7 w-7 animate-spin" />

            <span className="sr-only">
              Loading organizations
            </span>
          </div>
        )}

        {isError && (
          <div
            role="alert"
            className="space-y-3"
          >
            <p className="text-sm text-red-600">
              Unable to load organizations.
            </p>

            <Button
              variant="outline"
              onClick={() => void refetch()}
            >
              Retry
            </Button>
          </div>
        )}

        {!isLoading && !isError && data && (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      Organization
                    </TableHead>

                    <TableHead>Slug</TableHead>

                    <TableHead>Members</TableHead>

                    <TableHead>Projects</TableHead>

                    <TableHead>Teams</TableHead>

                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {data.items.map(
                    (organization) => (
                      <TableRow
                        key={organization.id}
                      >
                        <TableCell className="font-medium">
                          {organization.name}
                        </TableCell>

                        <TableCell>
                          {organization.slug}
                        </TableCell>

                        <TableCell>
                          {
                            organization._count
                              .memberships
                          }
                        </TableCell>

                        <TableCell>
                          {
                            organization._count
                              .projects
                          }
                        </TableCell>

                        <TableCell>
                          {
                            organization._count
                              .teams
                          }
                        </TableCell>

                        <TableCell>
                          {
                            organization.createdAt
                              .slice(0, 10)
                          }
                        </TableCell>
                      </TableRow>
                    )
                  )}

                  {data.items.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-8 text-center text-muted-foreground"
                      >
                        No organizations found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            <Pagination
              page={page}
              totalPages={data.totalPages}
              total={data.total}
              onPageChange={setPage}
              disabled={isFetching}
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}