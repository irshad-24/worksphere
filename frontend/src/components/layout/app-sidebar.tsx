"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Building2,
  FolderKanban,
  ListTodo,
  ShieldCheck,
  Layers,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

import { useRole } from "@/hooks/use-role";

import { OrganizationSwitcher } from "./organization-switcher";

interface NavigationItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

interface AppSidebarProps {
  onNavigate?: () => void;
}

export function AppSidebar({
  onNavigate,
}: AppSidebarProps) {
  const pathname = usePathname();

  const {
    organizationRole,
    isPlatformAdmin,
    activeOrganization,
    config,
  } = useRole();

  const navigation: NavigationItem[] = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Organizations",
      href: "/organizations",
      icon: Building2,
    },
  ];

  if (activeOrganization) {
    navigation.push({
      label: "Projects",
      href: "/projects",
      icon: FolderKanban,
    });

    navigation.push({
      label:
        organizationRole === "MEMBER"
          ? "My Tasks"
          : organizationRole === "AUDITOR"
            ? "Tasks (Read Only)"
            : organizationRole === "MANAGER"
              ? "Manage Tasks"
              : "Tasks",

      href:
        organizationRole === "MEMBER"
          ? "/tasks?assignment=MINE"
          : "/tasks",

      icon: ListTodo,
    });
  }

  if (isPlatformAdmin) {
    navigation.push({
      label: "Administration",
      href: "/admin",
      icon: ShieldCheck,
    });
  }

  return (
    <aside className="flex h-full w-full flex-col bg-slate-950 text-white">
      {/* Branding */}
      <div className="border-b border-slate-800 px-5 py-6">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-3"
        >
          <div className="rounded-xl bg-blue-600 p-2.5">
            <Layers className="h-6 w-6" />
          </div>

          <div>
            <p className="text-xl font-bold">
              WorkSphere
            </p>

            <p className="text-xs text-slate-400">
              Workspace Management
            </p>
          </div>
        </Link>
      </div>

      {/* Organization Switcher */}
      <div className="border-b border-slate-800 p-4">
        <OrganizationSwitcher />
      </div>

      {/* Current Role */}
      {config && (
        <div className="mx-4 mt-5 rounded-xl border border-slate-800 bg-slate-900 p-3">
          <p className="text-xs text-slate-400">
            Current role
          </p>

          <p className="mt-1 text-sm font-semibold text-white">
            {config.label}
          </p>

          {isPlatformAdmin && organizationRole && (
            <p className="mt-1 text-xs text-slate-400">
              Workspace role: {organizationRole}
            </p>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav
        aria-label="Main navigation"
        className="flex-1 space-y-2 overflow-y-auto px-3 py-6"
      >
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Workspace
        </p>

        {navigation.map((item) => {
          const Icon = item.icon;

          const routePath = item.href.split("?")[0];

          const isActive =
            pathname === routePath ||
            pathname.startsWith(`${routePath}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={
                isActive ? "page" : undefined
              }
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors",

                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />

              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-800 p-4">
        <p className="text-xs text-slate-500">
          WorkSphere v1.0
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Multi-tenant workspace platform
        </p>
      </div>
    </aside>
  );
}