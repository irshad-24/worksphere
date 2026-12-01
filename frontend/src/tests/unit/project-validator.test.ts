import { describe, it, expect } from "vitest";

import { projectSchema } from "@/validators/project.validator";

describe("Project validation", () => {
  const validProject = {
    name: "AI Workflow Automation",
    description: "Enterprise workflow automation platform",
    status: "ACTIVE",
    startDate: "2026-11-30",
    endDate: "2026-12-31",
  };

  it("accepts valid project data", () => {
    const result = projectSchema.safeParse(validProject);

    expect(result.success).toBe(true);
  });

  it("rejects an empty project name", () => {
    const result = projectSchema.safeParse({
      ...validProject,
      name: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a project name shorter than two characters", () => {
    const result = projectSchema.safeParse({
      ...validProject,
      name: "A",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a project name exceeding 150 characters", () => {
    const result = projectSchema.safeParse({
      ...validProject,
      name: "A".repeat(151),
    });

    expect(result.success).toBe(false);
  });

  it("rejects descriptions exceeding 5000 characters", () => {
    const result = projectSchema.safeParse({
      ...validProject,
      description: "A".repeat(5001),
    });

    expect(result.success).toBe(false);
  });

  it("rejects an invalid project status", () => {
    const result = projectSchema.safeParse({
      ...validProject,
      status: "UNKNOWN",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an end date before the start date", () => {
    const result = projectSchema.safeParse({
      ...validProject,
      startDate: "2026-12-31",
      endDate: "2026-11-30",
    });

    expect(result.success).toBe(false);
  });

  it("rejects malformed dates", () => {
    const result = projectSchema.safeParse({
      ...validProject,
      startDate: "invalid-date",
    });

    expect(result.success).toBe(false);
  });

  it("accepts projects without dates", () => {
    const result = projectSchema.safeParse({
      ...validProject,
      startDate: "",
      endDate: "",
    });

    expect(result.success).toBe(true);
  });

  it("accepts all supported project statuses", () => {
    const statuses = [
      "PLANNED",
      "ACTIVE",
      "ON_HOLD",
      "COMPLETED",
      "CANCELLED",
    ];

    for (const status of statuses) {
      const result = projectSchema.safeParse({
        ...validProject,
        status,
      });

      expect(result.success).toBe(true);
    }
  });

  it("accepts identical start and end dates", () => {
    const result = projectSchema.safeParse({
      ...validProject,
      startDate: "2026-12-01",
      endDate: "2026-12-01",
    });

    expect(result.success).toBe(true);
  });
});