import { z } from "zod";

export const taskStatuses = [
  "TODO",
  "IN_PROGRESS",
  "IN_REVIEW",
  "COMPLETED",
] as const;

export const taskPriorities = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
] as const;

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Task title must contain at least 2 characters")
    .max(150, "Task title cannot exceed 150 characters"),

  description: z
    .string()
    .trim()
    .max(5000, "Description cannot exceed 5000 characters"),

  status: z.enum(taskStatuses),

  priority: z.enum(taskPriorities),

  assigneeId: z.union([
    z.uuid(),
    z.literal(""),
  ]),

  dueDate: z.union([
    z.iso.date(),
    z.literal(""),
  ]),

  parentTaskId: z.union([
    z.uuid(),
    z.literal(""),
  ]),
});

export const taskStatusUpdateSchema = z.object({
  status: z.enum(taskStatuses),

  version: z
    .number()
    .int()
    .positive(),
});

export type TaskFormInput =
  z.infer<typeof taskSchema>;

export type TaskStatusUpdateInput =
  z.infer<typeof taskStatusUpdateSchema>;