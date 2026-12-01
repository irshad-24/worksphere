"use client";

import { create } from "zustand";

interface OrganizationState {
  activeOrganizationId: string | null;

  setActiveOrganization: (id: string) => void;

  clearOrganization: () => void;
}

export const useOrganizationStore =
  create<OrganizationState>((set) => ({
    activeOrganizationId: null,

    setActiveOrganization: (id) =>
      set({
        activeOrganizationId: id,
      }),

    clearOrganization: () =>
      set({
        activeOrganizationId: null,
      }),
  }));