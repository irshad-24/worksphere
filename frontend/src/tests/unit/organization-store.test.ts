import { describe, it, expect, beforeEach } from "vitest";

import { useOrganizationStore } from "@/store/organization-store";

describe("Organization store", () => {
  beforeEach(() => {
    useOrganizationStore.getState().clearOrganization();
  });

  it("starts without an active organization", () => {
    expect(
      useOrganizationStore.getState().activeOrganizationId
    ).toBeNull();
  });

  it("sets and switches the active organization", () => {
    useOrganizationStore
      .getState()
      .setActiveOrganization("org-001");

    expect(
      useOrganizationStore.getState().activeOrganizationId
    ).toBe("org-001");

    useOrganizationStore
      .getState()
      .setActiveOrganization("org-002");

    expect(
      useOrganizationStore.getState().activeOrganizationId
    ).toBe("org-002");
  });

  it("clears the active organization", () => {
    useOrganizationStore
      .getState()
      .setActiveOrganization("org-001");

    useOrganizationStore
      .getState()
      .clearOrganization();

    expect(
      useOrganizationStore.getState().activeOrganizationId
    ).toBeNull();
  });
});