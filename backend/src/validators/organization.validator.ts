import { z } from "zod";

export const createOrganizationSchema = z.object({
  name: z.string().trim().min(2).max(100),

  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
});

export const updateOrganizationSchema = z.object({
  name: z.string().trim().min(2).max(100),
});

export type CreateOrganizationInput = z.infer<
  typeof createOrganizationSchema
>;

export type UpdateOrganizationInput = z.infer<
  typeof updateOrganizationSchema
>;