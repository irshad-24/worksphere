import { z } from "zod";

export const projectStatuses = [
  "PLANNED",
  "ACTIVE",
  "ON_HOLD",
  "COMPLETED",
  "CANCELLED",
] as const;

export const projectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Project name must contain at least 2 characters")
      .max(150, "Project name cannot exceed 150 characters"),

    description: z
      .string()
      .trim()
      .max(5000, "Description cannot exceed 5000 characters"),

    status: z.enum(projectStatuses),

    startDate: z.union([
      z.iso.date(),
      z.literal(""),
    ]),

    endDate: z.union([
      z.iso.date(),
      z.literal(""),
    ]),
  })
  .refine(
    (data) =>
      !data.startDate ||
      !data.endDate ||
      data.endDate >= data.startDate,
    {
      message: "End date must be on or after the start date",
      path: ["endDate"],
    }
  );

export type ProjectFormInput =
  z.infer<typeof projectSchema>;