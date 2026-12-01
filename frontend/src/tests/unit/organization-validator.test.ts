import { describe, it, expect } from "vitest";

import {
  createOrganizationSchema,
  updateOrganizationSchema,
} from "@/validators/organization.validator";

describe("Organization validation", () => {
  const validOrganization = {
    name: "Tech Solutions",
    slug: "tech-solutions",
  };

  it("accepts valid organization data", () => {
    const result =
      createOrganizationSchema.safeParse(validOrganization);

    expect(result.success).toBe(true);
  });

  it("rejects an empty organization name", () => {
    const result = createOrganizationSchema.safeParse({
      ...validOrganization,
      name: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a name shorter than two characters", () => {
    const result = createOrganizationSchema.safeParse({
      ...validOrganization,
      name: "A",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a name exceeding 100 characters", () => {
    const result = createOrganizationSchema.safeParse({
      ...validOrganization,
      name: "A".repeat(101),
    });

    expect(result.success).toBe(false);
  });

  it("rejects uppercase characters in the slug", () => {
    const result = createOrganizationSchema.safeParse({
      ...validOrganization,
      slug: "Tech-Solutions",
    });

    expect(result.success).toBe(false);
  });

  it("rejects spaces in the slug", () => {
    const result = createOrganizationSchema.safeParse({
      ...validOrganization,
      slug: "tech solutions",
    });

    expect(result.success).toBe(false);
  });

  it("rejects special characters in the slug", () => {
    const result = createOrganizationSchema.safeParse({
      ...validOrganization,
      slug: "tech@solutions",
    });

    expect(result.success).toBe(false);
  });

  it("accepts a valid organization name update", () => {
    const result = updateOrganizationSchema.safeParse({
      name: "Tech Solutions Pvt Ltd",
    });

    expect(result.success).toBe(true);
  });

  it("rejects an invalid organization name update", () => {
    const result = updateOrganizationSchema.safeParse({
      name: "",
    });

    expect(result.success).toBe(false);
  });

  it("trims unnecessary whitespace from the name", () => {
    const result = createOrganizationSchema.parse({
      ...validOrganization,
      name: "  Tech Solutions  ",
    });

    expect(result.name).toBe("Tech Solutions");
  });
});