import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";

import { KanbanBoard } from "@/features/tasks/kanban-board";
import { makeTask } from "@/tests/fixtures/task.fixture";

import type { Task } from "@/types";

vi.mock("@/features/tasks/task-card", () => ({
  TaskCard: ({ task }: { task: Task }) => (
    <article>{task.title}</article>
  ),
}));

const tasks: Task[] = [
  makeTask({
    id: "task-001",
    title: "Design database",
    status: "TODO",
  }),

  makeTask({
    id: "task-002",
    title: "Develop backend",
    status: "IN_PROGRESS",
  }),

  makeTask({
    id: "task-003",
    title: "Review authentication",
    status: "IN_REVIEW",
  }),

  makeTask({
    id: "task-004",
    title: "Setup repository",
    status: "COMPLETED",
  }),
];

function renderBoard(
  visibleTasks: Task[] = tasks,
  allTasks: Task[] = tasks
) {
  return render(
    <KanbanBoard
      tasks={visibleTasks}
      allTasks={allTasks}
      members={[]}
      role="OWNER"
      membershipId="membership-001"
    />
  );
}

describe("KanbanBoard", () => {
  it("renders all four workflow columns", () => {
    renderBoard();

    expect(
      screen.getByRole("region", { name: "To do tasks" })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("region", { name: "In progress tasks" })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("region", { name: "In review tasks" })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("region", { name: "Completed tasks" })
    ).toBeInTheDocument();
  });

  it("places tasks in their correct workflow columns", () => {
    renderBoard();

    const cases = [
      ["To do tasks", "Design database"],
      ["In progress tasks", "Develop backend"],
      ["In review tasks", "Review authentication"],
      ["Completed tasks", "Setup repository"],
    ];

    for (const [column, title] of cases) {
      const region = screen.getByRole("region", {
        name: column,
      });

      expect(
        within(region).getByText(title)
      ).toBeInTheDocument();
    }
  });

  it("displays the correct task count for a column", () => {
    const additionalTask = makeTask({
      id: "task-005",
      title: "Design API",
      status: "TODO",
    });

    renderBoard([...tasks, additionalTask]);

    const column = screen.getByRole("region", {
      name: "To do tasks",
    });

    expect(
      within(column).getByText("2")
    ).toBeInTheDocument();

    expect(
      within(column).getAllByRole("article")
    ).toHaveLength(2);
  });

  it("displays empty states when no tasks exist", () => {
    renderBoard([], []);

    expect(
      screen.getAllByText("No tasks")
    ).toHaveLength(4);

    expect(
      screen.queryAllByRole("article")
    ).toHaveLength(0);
  });

  it("only displays tasks included in the filtered list", () => {
    renderBoard([tasks[1]], tasks);

    expect(
      screen.getByText("Develop backend")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Design database")
    ).not.toBeInTheDocument();

    expect(
      screen.queryByText("Setup repository")
    ).not.toBeInTheDocument();

    expect(
      screen.getAllByText("No tasks")
    ).toHaveLength(3);
  });
});