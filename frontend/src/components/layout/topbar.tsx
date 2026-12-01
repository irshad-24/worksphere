"use client";

import { useState } from "react";

import {
  Menu,
  Building2,
} from "lucide-react";

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";

import {
  Button,
} from "@/components/ui/button";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import {
  Separator,
} from "@/components/ui/separator";

import {
  RoleBadge,
} from "@/components/shared/role-badge";

import {
  LogoutButton,
} from "@/features/auth/logout-button";

import {
  useRole,
} from "@/hooks/use-role";

import {
  AppSidebar,
} from "./app-sidebar";

export function Topbar() {
  const [mobileOpen, setMobileOpen] =
    useState(false);

  const {
    user,
    dashboardRole,
    activeOrganization,
    isPlatformAdmin,
  } = useRole();

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) =>
        part.charAt(0).toUpperCase()
      )
      .join("") || "U";

  return (
    <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b bg-background px-4 py-3 lg:px-6">
      {/* Left Section */}

      <div className="flex min-w-0 items-center gap-3">
        {/* Mobile Navigation */}

        <Sheet
          open={mobileOpen}
          onOpenChange={setMobileOpen}
        >
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="shrink-0 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>

          <SheetContent
            side="left"
            className="w-72 border-none bg-slate-950 p-0"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>
                Main navigation
              </SheetTitle>
            </SheetHeader>

            <AppSidebar
              onNavigate={() =>
                setMobileOpen(false)
              }
            />
          </SheetContent>
        </Sheet>

        {/* Workspace Name */}

        <div className="flex min-w-0 items-center gap-2">
          <Building2 className="hidden h-5 w-5 shrink-0 text-muted-foreground sm:block" />

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {activeOrganization?.name ??
                (isPlatformAdmin
                  ? "Platform Administration"
                  : "My Workspace")}
            </p>

            <p className="hidden text-xs text-muted-foreground sm:block">
              WorkSphere
            </p>
          </div>
        </div>
      </div>

      {/* Right Section */}

      <div className="flex shrink-0 items-center gap-3">
        {/* Role Badge */}

        {dashboardRole && (
          <div className="hidden xl:block">
            <RoleBadge
              role={dashboardRole}
            />
          </div>
        )}

        <Separator
          orientation="vertical"
          className="hidden h-8 xl:block"
        />

        {/* User Profile */}

        <div className="flex items-center gap-2">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-blue-100 font-semibold text-blue-700">
              {initials}
            </AvatarFallback>
          </Avatar>

          <div className="hidden max-w-40 md:block">
            <p className="truncate text-sm font-medium">
              {user?.name ?? "User"}
            </p>

            <p className="truncate text-xs text-muted-foreground">
              {user?.email}
            </p>
          </div>
        </div>

        {/* Logout */}

        <LogoutButton />
      </div>
    </header>
  );
}