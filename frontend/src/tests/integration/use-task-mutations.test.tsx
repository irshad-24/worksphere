import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

import {
  renderHook,
  act,
} from "@testing-library/react";

import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import type { ReactNode } from "react";

import { useTaskMutations } from "@/hooks/use-task-mutations";
import { taskService } from "@/services/task.service";
import { useAuthStore } from "@/store/auth-store";

import {
  makeTask,
  makeApiError,
  mockUser,
  organizationId,
  projectId,
} from "@/tests/fixtures/task.fixture";

const mocks = vi.hoisted(() => ({
  success: vi.fn(),
  error: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: mocks,
}));

vi.mock("@/services/task.service", () => ({
  taskService: {
    createTask: vi.fn(),
    updateTask: vi.fn(),
    deleteTask: vi.fn(),
  },
}));

const task = makeTask();

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });

  const invalidateQueries = vi.spyOn(
    queryClient,
    "invalidateQueries"
  );

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  }

  const hook = renderHook(
    () => useTaskMutations(organizationId, projectId),
    { wrapper: Wrapper }
  );

  return {
    ...hook,
    queryClient,
    invalidateQueries,
  };
}

function expectCacheInvalidation(
  invalidateQueries: ReturnType<typeof setup>["invalidateQueries"]
) {
  expect(invalidateQueries).toHaveBeenCalledWith({
    queryKey: [
      "tasks",
      mockUser.id,
      organizationId,
      projectId,
    ],
  });

  expect(invalidateQueries).toHaveBeenCalledWith({
    queryKey: [
      "projects",
      mockUser.id,
      organizationId,
    ],
  });
}

describe("useTaskMutations", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    useAuthStore.getState().setAuth(
      mockUser,
      "mock-access-token"
    );
  });

  it("creates tasks and invalidates related queries", async () => {
    vi.mocked(taskService.createTask).mockResolvedValue(task);

    const { result, invalidateQueries } = setup();

    const input = {
      title: task.title,
    };

    await act(async () => {
      await result.current.createTask.mutateAsync(input);
    });

    expect(taskService.createTask).toHaveBeenCalledWith(
      organizationId,
      projectId,
      input
    );

    expectCacheInvalidation(invalidateQueries);

    expect(mocks.success).toHaveBeenCalledWith(
      "Task created successfully"
    );
  });

  it("updates tasks using the supplied version", async () => {
    const updated = makeTask({
      status: "IN_PROGRESS",
      version: 2,
    });

    vi.mocked(taskService.updateTask).mockResolvedValue(updated);

    const { result, invalidateQueries } = setup();

    const input = {
      status: "IN_PROGRESS" as const,
      version: 1,
    };

    await act(async () => {
      const response =
        await result.current.updateTask.mutateAsync({
          taskId: task.id,
          input,
        });

      expect(response.version).toBe(2);
    });

    expect(taskService.updateTask).toHaveBeenCalledWith(
      organizationId,
      projectId,
      task.id,
      input
    );

    expectCacheInvalidation(invalidateQueries);

    expect(mocks.success).toHaveBeenCalledWith(
      "Task updated successfully"
    );
  });

  it("deletes tasks and refreshes related data", async () => {
    vi.mocked(taskService.deleteTask).mockResolvedValue({
      success: true,
    });

    const { result, invalidateQueries } = setup();

    await act(async () => {
      await result.current.deleteTask.mutateAsync(task.id);
    });

    expect(taskService.deleteTask).toHaveBeenCalledWith(
      organizationId,
      projectId,
      task.id
    );

    expectCacheInvalidation(invalidateQueries);

    expect(mocks.success).toHaveBeenCalledWith(
      "Task deleted successfully"
    );
  });

  it("invalidates stale queries when a version conflict occurs", async () => {
    const error = makeApiError(409);

    vi.mocked(taskService.updateTask).mockRejectedValue(error);

    const {
      result,
      invalidateQueries,
      queryClient,
    } = setup();

    const key = [
      "tasks",
      mockUser.id,
      organizationId,
      projectId,
    ];

    queryClient.setQueryData(key, [task]);

    await act(async () => {
      await expect(
        result.current.updateTask.mutateAsync({
          taskId: task.id,
          input: {
            version: 1,
            status: "COMPLETED",
          },
        })
      ).rejects.toBe(error);
    });

    expectCacheInvalidation(invalidateQueries);

    expect(
      queryClient.getQueryState(key)?.isInvalidated
    ).toBe(true);

    expect(mocks.error).toHaveBeenCalledWith(
      "Task was modified or a conflict occurred. " +
      "Latest data has been loaded. " +
      "Review the task before trying again."
    );

    expect(mocks.success).not.toHaveBeenCalled();
  });

  it("does not automatically retry a conflicting update", async () => {
    const error = makeApiError(409);

    vi.mocked(taskService.updateTask).mockRejectedValue(error);

    const { result } = setup();

    await act(async () => {
      await expect(
        result.current.updateTask.mutateAsync({
          taskId: task.id,
          input: {
            version: 1,
            status: "COMPLETED",
          },
        })
      ).rejects.toBe(error);
    });

    expect(taskService.updateTask).toHaveBeenCalledTimes(1);
  });

  it("handles invalid task creation input safely", async () => {
    const error = makeApiError(400);

    vi.mocked(taskService.createTask).mockRejectedValue(error);

    const { result, invalidateQueries } = setup();

    await act(async () => {
      await expect(
        result.current.createTask.mutateAsync({
          title: "",
        })
      ).rejects.toBe(error);
    });

    expect(mocks.error).toHaveBeenCalledWith(
      "Please check the information you entered."
    );

    expect(invalidateQueries).not.toHaveBeenCalled();
  });

  it("handles unauthorized task updates safely", async () => {
    const error = makeApiError(403);

    vi.mocked(taskService.updateTask).mockRejectedValue(error);

    const { result, invalidateQueries } = setup();

    await act(async () => {
      await expect(
        result.current.updateTask.mutateAsync({
          taskId: task.id,
          input: {
            version: 1,
            status: "COMPLETED",
          },
        })
      ).rejects.toBe(error);
    });

    expect(mocks.error).toHaveBeenCalledWith(
      "You do not have permission to perform this action."
    );

    expect(invalidateQueries).not.toHaveBeenCalled();
  });

  it("handles deletion failures without exposing internal errors", async () => {
    const error = makeApiError(500);

    vi.mocked(taskService.deleteTask).mockRejectedValue(error);

    const { result, invalidateQueries } = setup();

    await act(async () => {
      await expect(
        result.current.deleteTask.mutateAsync(task.id)
      ).rejects.toBe(error);
    });

    expect(mocks.error).toHaveBeenCalledWith(
      "Something went wrong. Please try again."
    );

    expect(invalidateQueries).not.toHaveBeenCalled();
    expect(mocks.success).not.toHaveBeenCalled();
  });

  it("handles network failures safely", async () => {
    const error = {
      isAxiosError: true,
    };

    vi.mocked(taskService.createTask).mockRejectedValue(error);

    const { result } = setup();

    await act(async () => {
      await expect(
        result.current.createTask.mutateAsync({
          title: "New task",
        })
      ).rejects.toBe(error);
    });

    expect(mocks.error).toHaveBeenCalledWith(
      "Unable to connect to the server. Please try again."
    );

    expect(mocks.success).not.toHaveBeenCalled();
  });
});