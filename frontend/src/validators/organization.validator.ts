import { z } from "zod";

export const createOrganizationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(100, "Name cannot exceed 100 characters"),

  slug: z
    .string()
    .trim()
    .min(2, "Slug must contain at least 2 characters")
    .max(60, "Slug cannot exceed 60 characters")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers and hyphens"
    ),
});

export const updateOrganizationSchema =
  createOrganizationSchema.pick({
    name: true,
  });

export type CreateOrganizationFormInput =
  z.infer<typeof createOrganizationSchema>;

export type UpdateOrganizationFormInput =
  z.infer<typeof updateOrganizationSchema>;