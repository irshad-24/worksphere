import { z } from "zod";

const taskStatus = z.enum([
  "TODO",
  "IN_PROGRESS",
  "IN_REVIEW",
  "COMPLETED",
]);

const taskPriority = z.enum([
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
]);

export const createTaskSchema = z.object({
  title: z.string().trim().min(2).max(200),
  description: z.string().max(5000).optional(),
  status: taskStatus.default("TODO"),
  priority: taskPriority.default("MEDIUM"),
  dueDate: z.coerce.date().optional(),
  assigneeId: z.string().uuid().optional(),
  milestoneId: z.string().uuid().optional(),
  parentTaskId: z.string().uuid().optional(),
}).strict();

export const updateTaskSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),
  description: z.string().max(5000).nullable().optional(),
  status: taskStatus.optional(),
  priority: taskPriority.optional(),
  dueDate: z.coerce.date().nullable().optional(),
  assigneeId: z.string().uuid().nullable().optional(),
  version: z.number().int().positive(),
}).strict().refine(
  (data) => Object.keys(data).length > 1,
  { message: "At least one update field is required" }
);

export type CreateTaskInput = z.infer<
  typeof createTaskSchema
>;

export type UpdateTaskInput = z.infer<
  typeof updateTaskSchema
>;