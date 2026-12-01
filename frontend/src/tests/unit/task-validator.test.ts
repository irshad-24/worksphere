import { describe, it, expect } from "vitest";

import {
  taskSchema,
  taskStatusUpdateSchema,
} from "@/validators/task.validator";

describe("Task validation", () => {
  const validTask = {
    title: "Develop Authentication Module",
    description: "Implement JWT authentication",
    status: "TODO",
    priority: "HIGH",
    assigneeId: "",
    parentTaskId: "",
    dueDate: "2026-12-15",
  };

  it("accepts valid task data", () => {
    const result = taskSchema.safeParse(validTask);

    expect(result.success).toBe(true);
  });

  it("rejects an empty task title", () => {
    const result = taskSchema.safeParse({
      ...validTask,
      title: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a task title exceeding 150 characters", () => {
    const result = taskSchema.safeParse({
      ...validTask,
      title: "A".repeat(151),
    });

    expect(result.success).toBe(false);
  });

  it("rejects an invalid task status", () => {
    const result = taskSchema.safeParse({
      ...validTask,
      status: "UNKNOWN",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an invalid task priority", () => {
    const result = taskSchema.safeParse({
      ...validTask,
      priority: "EXTREME",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an invalid assignee UUID", () => {
    const result = taskSchema.safeParse({
      ...validTask,
      assigneeId: "invalid-user-id",
    });

    expect(result.success).toBe(false);
  });

  it("accepts a valid assignee UUID", () => {
    const result = taskSchema.safeParse({
      ...validTask,
      assigneeId: "550e8400-e29b-41d4-a716-446655440000",
    });

    expect(result.success).toBe(true);
  });

  it("rejects an invalid parent task UUID", () => {
    const result = taskSchema.safeParse({
      ...validTask,
      parentTaskId: "invalid-task-id",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an invalid due date", () => {
    const result = taskSchema.safeParse({
      ...validTask,
      dueDate: "invalid-date",
    });

    expect(result.success).toBe(false);
  });

  it("accepts a task without a due date", () => {
    const result = taskSchema.safeParse({
      ...validTask,
      dueDate: "",
    });

    expect(result.success).toBe(true);
  });

  it("rejects descriptions exceeding 5000 characters", () => {
    const result = taskSchema.safeParse({
      ...validTask,
      description: "A".repeat(5001),
    });

    expect(result.success).toBe(false);
  });
});

describe("Task status update validation", () => {
  it("accepts a valid status update with a version", () => {
    const result = taskStatusUpdateSchema.safeParse({
      status: "IN_PROGRESS",
      version: 1,
    });

    expect(result.success).toBe(true);
  });

  it("rejects version zero", () => {
    const result = taskStatusUpdateSchema.safeParse({
      status: "IN_PROGRESS",
      version: 0,
    });

    expect(result.success).toBe(false);
  });

  it("rejects a negative version", () => {
    const result = taskStatusUpdateSchema.safeParse({
      status: "COMPLETED",
      version: -1,
    });

    expect(result.success).toBe(false);
  });

  it("rejects a fractional version", () => {
    const result = taskStatusUpdateSchema.safeParse({
      status: "COMPLETED",
      version: 1.5,
    });

    expect(result.success).toBe(false);
  });

  it("rejects updates without a version", () => {
    const result = taskStatusUpdateSchema.safeParse({
      status: "COMPLETED",
    });

    expect(result.success).toBe(false);
  });

  it("rejects invalid status transitions at input level", () => {
    const result = taskStatusUpdateSchema.safeParse({
      status: "UNKNOWN",
      version: 1,
    });

    expect(result.success).toBe(false);
  });
});