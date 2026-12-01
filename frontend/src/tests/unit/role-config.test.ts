import { describe, it, expect } from "vitest";

import {
  roleConfig,
  resolveDashboardRole,
} from "@/lib/role-config";

import type {
  DashboardRole,
} from "@/lib/role-config";

import type {
  Role,
  PlatformRole,
} from "@/types";

describe("Dashboard role resolution", () => {
  const roleCases: [
    PlatformRole | null | undefined,
    Role | null | undefined,
    DashboardRole | null
  ][] = [
    ["USER", "OWNER", "OWNER"],
    ["USER", "MANAGER", "MANAGER"],
    ["USER", "MEMBER", "MEMBER"],
    ["USER", "AUDITOR", "AUDITOR"],

    ["PLATFORM_ADMIN", "OWNER", "PLATFORM_ADMIN"],
    ["PLATFORM_ADMIN", "MANAGER", "PLATFORM_ADMIN"],
    ["PLATFORM_ADMIN", "MEMBER", "PLATFORM_ADMIN"],
    ["PLATFORM_ADMIN", "AUDITOR", "PLATFORM_ADMIN"],

    ["PLATFORM_ADMIN", null, "PLATFORM_ADMIN"],
    ["PLATFORM_ADMIN", undefined, "PLATFORM_ADMIN"],

    ["USER", null, null],
    ["USER", undefined, null],

    [null, null, null],
    [undefined, undefined, null],
  ];

  it.each(roleCases)(
    "resolves platform role %s and organization role %s to %s",
    (platformRole, organizationRole, expected) => {
      expect(
        resolveDashboardRole(
          platformRole,
          organizationRole
        )
      ).toBe(expected);
    }
  );
});

describe("Dashboard role configuration", () => {
  const roles: DashboardRole[] = [
    "PLATFORM_ADMIN",
    "OWNER",
    "MANAGER",
    "MEMBER",
    "AUDITOR",
  ];

  it("contains exactly five supported dashboard roles", () => {
    expect(
      Object.keys(roleConfig).sort()
    ).toEqual([...roles].sort());
  });

  it.each(roles)(
    "provides complete configuration for %s",
    (role) => {
      const config = roleConfig[role];

      expect(config.label.trim()).not.toBe("");
      expect(config.description.trim()).not.toBe("");
      expect(config.dashboardTitle.trim()).not.toBe("");
      expect(config.badgeClassName.trim()).not.toBe("");

      expect(
        config.capabilities.length
      ).toBeGreaterThan(0);
    }
  );

  it("provides unique labels for every role", () => {
    const labels = roles.map(
      (role) => roleConfig[role].label
    );

    expect(
      new Set(labels).size
    ).toBe(roles.length);
  });

  it("provides unique dashboard titles for every role", () => {
    const titles = roles.map(
      (role) => roleConfig[role].dashboardTitle
    );

    expect(
      new Set(titles).size
    ).toBe(roles.length);
  });

  it("provides the correct platform administrator dashboard", () => {
    expect(
      roleConfig.PLATFORM_ADMIN.dashboardTitle
    ).toBe("Platform Administration");
  });

  it("provides the correct organization owner dashboard", () => {
    expect(
      roleConfig.OWNER.dashboardTitle
    ).toBe("Organization Overview");
  });

  it("provides the correct project manager dashboard", () => {
    expect(
      roleConfig.MANAGER.dashboardTitle
    ).toBe("Project Management Overview");
  });

  it("provides the correct team member dashboard", () => {
    expect(
      roleConfig.MEMBER.dashboardTitle
    ).toBe("My Work Overview");
  });

  it("provides the correct auditor dashboard", () => {
    expect(
      roleConfig.AUDITOR.dashboardTitle
    ).toBe("Audit Overview");
  });

  it("includes assigned task updates in member capabilities", () => {
    expect(
      roleConfig.MEMBER.capabilities
    ).toContain("Update assigned task status");
  });

  it("describes auditor access as read-only", () => {
    expect(
      roleConfig.AUDITOR.description
    ).toContain("read-only");
  });

  it("includes platform statistics in administrator capabilities", () => {
    expect(
      roleConfig.PLATFORM_ADMIN.capabilities
    ).toContain("View platform-wide statistics");
  });
});