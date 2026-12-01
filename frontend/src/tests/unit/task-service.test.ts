import { describe, it, expect, vi, beforeEach } from "vitest";

import api from "@/lib/api";
import { taskService } from "@/services/task.service";

import {
  makeTask,
  makeApiError,
  organizationId,
  projectId,
} from "@/tests/fixtures/task.fixture";

vi.mock("@/lib/api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

const task = makeTask();

const basePath =
  `/organizations/${organizationId}/projects/${projectId}/tasks`;

function response<T>(data: T) {
  return {
    data: {
      success: true,
      data,
    },
  };
}

describe("Task service", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("fetches tasks using the organization and project IDs", async () => {
    vi.mocked(api.get).mockResolvedValue(response([task]));

    const result = await taskService.getTasks(
      organizationId,
      projectId
    );

    expect(api.get).toHaveBeenCalledWith(basePath);
    expect(result).toEqual([task]);
  });

  it("fetches a specific task", async () => {
    vi.mocked(api.get).mockResolvedValue(response(task));

    const result = await taskService.getTask(
      organizationId,
      projectId,
      task.id
    );

    expect(api.get).toHaveBeenCalledWith(
      `${basePath}/${task.id}`
    );

    expect(result).toEqual(task);
  });

  it("creates a task with the supplied input", async () => {
    const input = {
      title: task.title,
      priority: "MEDIUM" as const,
    };

    vi.mocked(api.post).mockResolvedValue(response(task));

    const result = await taskService.createTask(
      organizationId,
      projectId,
      input
    );

    expect(api.post).toHaveBeenCalledWith(basePath, input);
    expect(result).toEqual(task);
  });

  it("includes the original version when updating a task", async () => {
    const input = {
      status: "IN_PROGRESS" as const,
      version: 1,
    };

    const updated = makeTask({
      status: "IN_PROGRESS",
      version: 2,
    });

    vi.mocked(api.patch).mockResolvedValue(response(updated));

    const result = await taskService.updateTask(
      organizationId,
      projectId,
      task.id,
      input
    );

    expect(api.patch).toHaveBeenCalledWith(
      `${basePath}/${task.id}`,
      input
    );

    expect(result.version).toBe(2);
    expect(result.status).toBe("IN_PROGRESS");
  });

  it("propagates stale-version conflicts without retrying", async () => {
    const error = makeApiError(409);

    vi.mocked(api.patch).mockRejectedValue(error);

    await expect(
      taskService.updateTask(
        organizationId,
        projectId,
        task.id,
        { version: 1, status: "COMPLETED" }
      )
    ).rejects.toBe(error);

    expect(api.patch).toHaveBeenCalledTimes(1);
  });

  it("deletes the requested task", async () => {
    const result = {
      success: true,
      message: "Task deleted successfully",
    };

    vi.mocked(api.delete).mockResolvedValue({
      data: result,
    });

    expect(
      await taskService.deleteTask(
        organizationId,
        projectId,
        task.id
      )
    ).toEqual(result);

    expect(api.delete).toHaveBeenCalledWith(
      `${basePath}/${task.id}`
    );
  });

  it("propagates unauthorized access errors", async () => {
    const error = makeApiError(403);

    vi.mocked(api.get).mockRejectedValue(error);

    await expect(
      taskService.getTasks(organizationId, projectId)
    ).rejects.toBe(error);
  });

  it("propagates server failures during creation", async () => {
    const error = makeApiError(500);

    vi.mocked(api.post).mockRejectedValue(error);

    await expect(
      taskService.createTask(
        organizationId,
        projectId,
        { title: "New task" }
      )
    ).rejects.toBe(error);
  });
});