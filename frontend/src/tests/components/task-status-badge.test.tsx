import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import { TaskStatusBadge } from "@/features/tasks/task-status-badge";
import type { TaskStatus } from "@/types";

describe("TaskStatusBadge", () => {
  const cases: [TaskStatus, string, string][] = [
    ["TODO", "To do", "bg-slate-100"],
    ["IN_PROGRESS", "In progress", "bg-blue-100"],
    ["IN_REVIEW", "In review", "bg-amber-100"],
    ["COMPLETED", "Completed", "bg-green-100"],
  ];

  it.each(cases)(
    "renders the correct badge for %s",
    (status, label, className) => {
      render(<TaskStatusBadge status={status} />);

      expect(screen.getByText(label)).toBeInTheDocument();
      expect(screen.getByText(label)).toHaveClass(className);
    }
  );
});