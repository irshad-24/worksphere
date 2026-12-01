import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import { TaskPriorityBadge } from "@/features/tasks/task-priority-badge";
import type { Priority } from "@/types";

describe("TaskPriorityBadge", () => {
  const cases: [Priority, string, string][] = [
    ["LOW", "Low", "bg-slate-100"],
    ["MEDIUM", "Medium", "bg-blue-100"],
    ["HIGH", "High", "bg-orange-100"],
    ["URGENT", "Urgent", "bg-red-100"],
  ];

  it.each(cases)(
    "renders the correct badge for %s",
    (priority, label, className) => {
      render(<TaskPriorityBadge priority={priority} />);

      expect(screen.getByText(label)).toBeInTheDocument();
      expect(screen.getByText(label)).toHaveClass(className);
    }
  );
});