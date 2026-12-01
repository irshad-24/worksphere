import Link from "next/link";

import {
  ShieldAlert,
  ArrowLeft,
} from "lucide-react";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

interface AccessDeniedProps {
  title?: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
}

export function AccessDenied({
  title = "Access denied",

  description =
    "You do not have permission to access this page. Contact your administrator if you believe this is incorrect.",

  backHref = "/dashboard",

  backLabel = "Back to dashboard",
}: AccessDeniedProps) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-sm">
        <CardContent className="flex flex-col items-center gap-5 p-10 text-center">
          <div className="rounded-full bg-red-100 p-5 text-red-600">
            <ShieldAlert className="h-12 w-12" />
          </div>

          <p className="text-sm font-semibold text-red-600">
            Restricted access
          </p>

          <h1 className="text-3xl font-bold">
            {title}
          </h1>

          <p
            role="alert"
            className="text-sm leading-relaxed text-muted-foreground"
          >
            {description}
          </p>

          <Link
            href={backHref}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700"
          >
            <ArrowLeft className="h-4 w-4" />

            {backLabel}
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}