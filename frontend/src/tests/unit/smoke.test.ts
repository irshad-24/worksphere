import { describe, it, expect } from "vitest";

describe("Vitest environment", () => {
  it("executes a basic assertion", () => {
    expect(2 + 2).toBe(4);
  });

  it("supports object assertions", () => {
    const user = {
      name: "Test User",
      role: "OWNER",
    };

    expect(user).toEqual({
      name: "Test User",
      role: "OWNER",
    });
  });

  it("supports array assertions", () => {
    const roles = [
      "OWNER",
      "MANAGER",
      "MEMBER",
      "AUDITOR",
    ];

    expect(roles).toContain("MANAGER");
    expect(roles).toHaveLength(4);
  });

  it("provides a browser-like environment", () => {
    expect(document).toBeDefined();
    expect(window).toBeDefined();
  });
});