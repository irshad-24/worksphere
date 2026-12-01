"use client";

import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  Button,
} from "@/components/ui/button";

interface PaginationProps {
  page: number;

  totalPages: number;

  total: number;

  onPageChange: (
    page: number
  ) => void;

  disabled?: boolean;
}

export function Pagination({
  page,
  totalPages,
  total,
  onPageChange,
  disabled = false,
}: PaginationProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
      <p className="text-sm text-muted-foreground">
        {total} total records
      </p>

      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          disabled={
            disabled || page <= 1
          }
          onClick={() =>
            onPageChange(page - 1)
          }
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />

          Previous
        </Button>

        <span className="text-sm">
          Page {page} of{" "}
          {Math.max(totalPages, 1)}
        </span>

        <Button
          variant="outline"
          size="sm"
          disabled={
            disabled ||
            page >= totalPages
          }
          onClick={() =>
            onPageChange(page + 1)
          }
          aria-label="Next page"
        >
          Next

          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}