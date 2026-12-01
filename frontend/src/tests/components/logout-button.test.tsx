import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import { LogoutButton } from "@/features/auth/logout-button";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth-store";
import { useOrganizationStore } from "@/store/organization-store";

import type { User } from "@/types";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mocks.replace,
  }),
}));

vi.mock("sonner", () => ({
  toast: {
    success: mocks.success,
    error: mocks.error,
  },
}));

vi.mock("@/services/auth.service", () => ({
  authService: {
    logout: vi.fn(),
  },
}));

const mockUser: User = {
  id: "user-001",
  name: "Test User",
  email: "test@worksphere.com",
  platformRole: "USER",
  isActive: true,
  createdAt: "2026-11-30T10:00:00.000Z",
};

function renderLogoutButton() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });

  queryClient.setQueryData(
    ["workspace-data"],
    { privateData: true }
  );

  const user = userEvent.setup();

  render(
    <QueryClientProvider client={queryClient}>
      <LogoutButton />
    </QueryClientProvider>
  );

  return { user, queryClient };
}

describe("LogoutButton", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    useAuthStore.getState().setAuth(
      mockUser,
      "mock-access-token"
    );

    useOrganizationStore
      .getState()
      .setActiveOrganization("org-001");
  });

  it("renders an enabled logout button", () => {
    renderLogoutButton();

    expect(
      screen.getByRole("button", {
        name: "Logout",
      })
    ).toBeEnabled();
  });

  it("clears session and workspace data after successful logout", async () => {
    vi.mocked(authService.logout).mockResolvedValue(undefined);

    const { user, queryClient } = renderLogoutButton();

    const cancelQueries = vi.spyOn(
      queryClient,
      "cancelQueries"
    );

    await user.click(
      screen.getByRole("button", {
        name: "Logout",
      })
    );

    await waitFor(() => {
      expect(mocks.replace).toHaveBeenCalledWith("/login");
    });

    expect(authService.logout).toHaveBeenCalledTimes(1);

    expect(cancelQueries).toHaveBeenCalled();

    const authState = useAuthStore.getState();

    expect(authState.user).toBeNull();
    expect(authState.accessToken).toBeNull();
    expect(authState.isAuthenticated).toBe(false);

    expect(
      useOrganizationStore.getState().activeOrganizationId
    ).toBeNull();

    expect(
      queryClient.getQueryData(["workspace-data"])
    ).toBeUndefined();

    expect(mocks.success).toHaveBeenCalledWith(
      "Logged out successfully"
    );
  });

  it("handles logout failures without exposing internal errors", async () => {
    vi.mocked(authService.logout).mockRejectedValue(
      new Error("Sensitive internal server information")
    );

    const { user, queryClient } = renderLogoutButton();

    await user.click(
      screen.getByRole("button", {
        name: "Logout",
      })
    );

    await waitFor(() => {
      expect(mocks.error).toHaveBeenCalledWith(
        "Unable to log out. Please try again."
      );
    });

    expect(
      useAuthStore.getState().isAuthenticated
    ).toBe(true);

    expect(
      useAuthStore.getState().accessToken
    ).toBe("mock-access-token");

    expect(
      useOrganizationStore.getState().activeOrganizationId
    ).toBe("org-001");

    expect(
      queryClient.getQueryData(["workspace-data"])
    ).toEqual({ privateData: true });

    expect(mocks.replace).not.toHaveBeenCalled();

    expect(
      screen.getByRole("button", {
        name: "Logout",
      })
    ).toBeEnabled();
  });

  it("prevents duplicate logout requests while signing out", async () => {
    let resolveLogout!: () => void;

    vi.mocked(authService.logout).mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveLogout = resolve;
        })
    );

    const { user } = renderLogoutButton();

    await user.click(
      screen.getByRole("button", {
        name: "Logout",
      })
    );

    const loadingButton = await screen.findByRole(
      "button",
      {
        name: "Signing out...",
      }
    );

    expect(loadingButton).toBeDisabled();

    await user.click(loadingButton);

    expect(authService.logout).toHaveBeenCalledTimes(1);

    resolveLogout();

    await waitFor(() => {
      expect(mocks.replace).toHaveBeenCalledWith("/login");
    });
  });
});