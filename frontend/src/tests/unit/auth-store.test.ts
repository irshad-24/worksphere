import {
  describe,
  it,
  expect,
  beforeEach,
} from "vitest";

import { useAuthStore } from "@/store/auth-store";

import type { User } from "@/types";

const mockUser: User = {
  id: "user-001",
  name: "Test User",
  email: "test@worksphere.com",
  platformRole: "USER",
  isActive: true,
  createdAt: "2026-11-30T10:00:00.000Z",
};

describe("Authentication store", () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isInitialized: false,
    });
  });

  it("starts with an unauthenticated state", () => {
    const state = useAuthStore.getState();

    expect(state.user).toBeNull();
    expect(state.accessToken).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.isInitialized).toBe(false);
  });

  it("stores authenticated user information", () => {
    useAuthStore.getState().setAuth(
      mockUser,
      "mock-access-token"
    );

    const state = useAuthStore.getState();

    expect(state.user).toEqual(mockUser);
    expect(state.accessToken).toBe("mock-access-token");
    expect(state.isAuthenticated).toBe(true);
    expect(state.isInitialized).toBe(true);
  });

  it("clears user information and access tokens on logout", () => {
    useAuthStore.getState().setAuth(
      mockUser,
      "mock-access-token"
    );

    useAuthStore.getState().clearAuth();

    const state = useAuthStore.getState();

    expect(state.user).toBeNull();
    expect(state.accessToken).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.isInitialized).toBe(true);
  });

  it("updates session initialization state", () => {
    useAuthStore.getState().setInitialized(true);

    expect(
      useAuthStore.getState().isInitialized
    ).toBe(true);

    useAuthStore.getState().setInitialized(false);

    expect(
      useAuthStore.getState().isInitialized
    ).toBe(false);
  });

  it("replaces previous authentication information", () => {
    useAuthStore.getState().setAuth(
      mockUser,
      "old-token"
    );

    const newUser: User = {
      ...mockUser,
      id: "user-002",
      name: "Second User",
      email: "second@worksphere.com",
    };

    useAuthStore.getState().setAuth(
      newUser,
      "new-token"
    );

    const state = useAuthStore.getState();

    expect(state.user).toEqual(newUser);
    expect(state.accessToken).toBe("new-token");
    expect(state.isAuthenticated).toBe(true);
  });
});