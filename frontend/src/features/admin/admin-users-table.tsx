"use client";

import { useState } from "react";

import {
  Loader2,
  Users,
} from "lucide-react";

import {
  Badge,
} from "@/components/ui/badge";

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
  useAdminUsers,
} from "@/hooks/use-admin";

export function AdminUsersTable() {
  const [page, setPage] = useState(1);

  const {
    data,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useAdminUsers(page, 10);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5 text-purple-600" />

          Platform users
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
              Loading users
            </span>
          </div>
        )}

        {isError && (
          <div
            role="alert"
            className="space-y-3"
          >
            <p className="text-sm text-red-600">
              Unable to load platform users.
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
                    <TableHead>Name</TableHead>

                    <TableHead>Email</TableHead>

                    <TableHead>Role</TableHead>

                    <TableHead>Status</TableHead>

                    <TableHead>
                      Organizations
                    </TableHead>

                    <TableHead>Joined</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {data.items.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {user.name}
                      </TableCell>

                      <TableCell>
                        {user.email}
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            user.platformRole ===
                            "PLATFORM_ADMIN"
                              ? "bg-purple-100 text-purple-700"
                              : ""
                          }
                        >
                          {user.platformRole ===
                          "PLATFORM_ADMIN"
                            ? "Administrator"
                            : "User"}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            user.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }
                        >
                          {user.isActive
                            ? "Active"
                            : "Inactive"}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        {user._count.memberships}
                      </TableCell>

                      <TableCell>
                        {user.createdAt.slice(0, 10)}
                      </TableCell>
                    </TableRow>
                  ))}

                  {data.items.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-8 text-center text-muted-foreground"
                      >
                        No users found.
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