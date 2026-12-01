import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

import {
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { TaskForm } from "@/features/tasks/task-form";

import {
  makeTask,
  makeApiError,
  organizationId,
  projectId,
} from "@/tests/fixtures/task.fixture";

import type { Task } from "@/types";

const mocks = vi.hoisted(() => ({
  createTask: vi.fn(),
  updateTask: vi.fn(),
  refetchMembers: vi.fn(),
  useOrganizationMembers: vi.fn(),
}));

vi.mock("@/hooks/use-task-mutations", () => ({
  useTaskMutations: () => ({
    createTask: {
      mutateAsync: mocks.createTask,
    },
    updateTask: {
      mutateAsync: mocks.updateTask,
    },
  }),
}));

vi.mock("@/hooks/use-organization-members", () => ({
  useOrganizationMembers: mocks.useOrganizationMembers,
}));

function setMembers(
  isLoading = false,
  isError = false
) {
  mocks.useOrganizationMembers.mockReturnValue({
    members: [],
    isLoading,
    isError,
    refetch: mocks.refetchMembers,
  });
}

function setup(task?: Task) {
  const user = userEvent.setup();
  const onSuccess = vi.fn();

  const view = render(
    <TaskForm
      organizationId={organizationId}
      projectId={projectId}
      tasks={[]}
      task={task}
      onSuccess={onSuccess}
    />
  );

  return {
    user,
    onSuccess,
    ...view,
  };
}

describe("TaskForm", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    setMembers();

    mocks.createTask.mockResolvedValue(makeTask());

    mocks.updateTask.mockResolvedValue(
      makeTask({ version: 2 })
    );
  });

  it("renders the task creation form", () => {
    setup();

    expect(
      screen.getByLabelText("Task title")
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText("Description")
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText("Due date")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Create task",
      })
    ).toBeEnabled();
  });

  it("rejects an empty task title", async () => {
    const { user } = setup();

    await user.click(
      screen.getByRole("button", {
        name: "Create task",
      })
    );

    await waitFor(() => {
      expect(
        screen.getByLabelText("Task title")
      ).toHaveAttribute("aria-invalid", "true");
    });

    expect(mocks.createTask).not.toHaveBeenCalled();
  });

  it("creates a task with valid input", async () => {
    const { user, onSuccess } = setup();

    await user.type(
      screen.getByLabelText("Task title"),
      "Implement workflow engine"
    );

    await user.type(
      screen.getByLabelText("Description"),
      "Develop automated workflow processing"
    );

    await user.click(
      screen.getByRole("button", {
        name: "Create task",
      })
    );

    await waitFor(() => {
      expect(mocks.createTask).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Implement workflow engine",
          description: "Develop automated workflow processing",
          status: "TODO",
          priority: "MEDIUM",
        })
      );

      expect(onSuccess).toHaveBeenCalledTimes(1);
    });
  });

  it("populates existing task information when editing", () => {
    const task = makeTask({ version: 3 });

    setup(task);

    expect(
      screen.getByLabelText("Task title")
    ).toHaveValue(task.title);

    expect(
      screen.getByLabelText("Description")
    ).toHaveValue(task.description);

    expect(
      screen.getByText("Editing task version: 3")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Save changes",
      })
    ).toBeEnabled();
  });

  it("submits the original version when editing a task", async () => {
    const task = makeTask({ version: 3 });

    const { user, onSuccess } = setup(task);

    const title = screen.getByLabelText("Task title");

    await user.clear(title);
    await user.type(title, "Updated authentication module");

    await user.click(
      screen.getByRole("button", {
        name: "Save changes",
      })
    );

    await waitFor(() => {
      expect(mocks.updateTask).toHaveBeenCalledWith({
        taskId: task.id,
        input: expect.objectContaining({
          title: "Updated authentication module",
          version: 3,
        }),
      });

      expect(onSuccess).toHaveBeenCalledTimes(1);
    });

    expect(mocks.createTask).not.toHaveBeenCalled();
  });

  it("preserves the original version when newer task props arrive", async () => {
    const task = makeTask({ version: 3 });

    const { user, rerender, onSuccess } = setup(task);

    rerender(
      <TaskForm
        organizationId={organizationId}
        projectId={projectId}
        tasks={[]}
        task={{
          ...task,
          version: 4,
          title: "Changed by another user",
        }}
        onSuccess={onSuccess}
      />
    );

    expect(
      screen.getByText("Editing task version: 3")
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Save changes",
      })
    );

    await waitFor(() => {
      expect(mocks.updateTask).toHaveBeenCalledWith({
        taskId: task.id,
        input: expect.objectContaining({
          version: 3,
          title: task.title,
        }),
      });
    });
  });

  it("blocks further submissions after a concurrency conflict", async () => {
    mocks.updateTask.mockRejectedValue(makeApiError(409));

    const { user, onSuccess } = setup(
      makeTask({ version: 1 })
    );

    await user.click(
      screen.getByRole("button", {
        name: "Save changes",
      })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "This task has changed since you opened it."
    );

    expect(
      screen.getByRole("alert")
    ).toHaveTextContent(
      "Close this form and reopen the task"
    );

    const button = screen.getByRole("button", {
      name: "Save changes",
    });

    await waitFor(() => {
      expect(button).toBeDisabled();
    });

    await user.click(button);

    expect(mocks.updateTask).toHaveBeenCalledTimes(1);
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("displays safe server errors during task creation", async () => {
    mocks.createTask.mockRejectedValue(makeApiError(500));

    const { user, onSuccess } = setup();

    await user.type(
      screen.getByLabelText("Task title"),
      "Implement task management"
    );

    await user.click(
      screen.getByRole("button", {
        name: "Create task",
      })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "Something went wrong. Please try again."
    );

    expect(
      screen.queryByText(
        "Sensitive internal server information"
      )
    ).not.toBeInTheDocument();

    expect(onSuccess).not.toHaveBeenCalled();

    await waitFor(() => {
      expect(
        screen.getByRole("button", {
          name: "Create task",
        })
      ).toBeEnabled();
    });
  });

  it("disables submission while organization members load", () => {
    setMembers(true);

    setup();

    expect(
      screen.getByText("Loading organization members...")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Create task",
      })
    ).toBeDisabled();
  });

  it("handles member loading failures and allows retry", async () => {
    setMembers(false, true);

    const { user } = setup();

    expect(
      screen.getByText("Unable to load members.")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Create task",
      })
    ).toBeDisabled();

    await user.click(
      screen.getByRole("button", {
        name: "Retry",
      })
    );

    expect(
      mocks.refetchMembers
    ).toHaveBeenCalledTimes(1);

    expect(mocks.createTask).not.toHaveBeenCalled();
  });
});