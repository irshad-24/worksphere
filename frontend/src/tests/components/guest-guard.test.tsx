import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, act } from "@testing-library/react";

import { GuestGuard } from "@/features/auth/guest-guard";
import { useAuthStore } from "@/store/auth-store";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => mocks,
}));

function renderGuard() {
  return render(
    <GuestGuard>
      <div>Guest login page</div>
    </GuestGuard>
  );
}

describe("GuestGuard", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useAuthStore.setState({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isInitialized: false,
    });
  });

  it("displays a loader while checking the session", () => {
    renderGuard();

    expect(screen.getByRole("status")).toHaveTextContent(
      "Checking your session"
    );

    expect(
      screen.queryByText("Guest login page")
    ).not.toBeInTheDocument();

    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("allows unauthenticated users to access guest pages", () => {
    useAuthStore.setState({
      isInitialized: true,
    });

    renderGuard();

    expect(
      screen.getByText("Guest login page")
    ).toBeInTheDocument();

    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("redirects authenticated users to the dashboard", () => {
    useAuthStore.setState({
      isInitialized: true,
      isAuthenticated: true,
    });

    renderGuard();

    expect(mocks.replace).toHaveBeenCalledWith("/dashboard");

    expect(
      screen.queryByText("Guest login page")
    ).not.toBeInTheDocument();
  });

  it("redirects when a guest becomes authenticated", () => {
    useAuthStore.setState({
      isInitialized: true,
    });

    renderGuard();

    expect(
      screen.getByText("Guest login page")
    ).toBeInTheDocument();

    act(() => {
      useAuthStore.setState({
        isAuthenticated: true,
      });
    });

    expect(mocks.replace).toHaveBeenCalledWith("/dashboard");

    expect(
      screen.queryByText("Guest login page")
    ).not.toBeInTheDocument();
  });

  it("allows guest access after session initialization completes", () => {
    renderGuard();

    act(() => {
      useAuthStore.setState({
        isInitialized: true,
        isAuthenticated: false,
      });
    });

    expect(
      screen.getByText("Guest login page")
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("status")
    ).not.toBeInTheDocument();

    expect(mocks.replace).not.toHaveBeenCalled();
  });
});