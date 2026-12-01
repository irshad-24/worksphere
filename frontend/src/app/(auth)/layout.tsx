import type { ReactNode } from "react";
import { Layers3, ShieldCheck, Workflow, Users } from "lucide-react";
import { GuestGuard } from "@/features/auth/guest-guard";

export default function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-slate-950 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <Layers3 className="h-8 w-8 text-blue-400" />
          <span className="text-2xl font-bold">
            WorkSphere
          </span>
        </div>

        <div className="space-y-8">
          <h1 className="text-5xl font-bold leading-tight">
            Manage projects.
            <br />
            Empower teams.
            <br />
            <span className="text-blue-400">
              Automate workflows.
            </span>
          </h1>

          <p className="max-w-lg text-lg text-slate-400">
            A unified workspace for organizations to
            collaborate, manage projects and streamline
            business operations.
          </p>

          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-blue-400" />
              Secure multi-tenant architecture
            </div>

            <div className="flex items-center gap-3">
              <Users className="text-blue-400" />
              Role-based team collaboration
            </div>

            <div className="flex items-center gap-3">
              <Workflow className="text-blue-400" />
              Project and workflow management
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-500">
          © 2026 WorkSphere.
        </p>
      </section>

      <section className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <Layers3 className="h-7 w-7 text-blue-600" />
            <span className="text-xl font-bold">
              WorkSphere
            </span>
          </div>

          <GuestGuard>{children}</GuestGuard>
        </div>
      </section>
    </main>
  );
}