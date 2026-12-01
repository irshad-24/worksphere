import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, act } from "@testing-library/react";

import { AuthGuard } from "@/features/auth/auth-guard";
import { useAuthStore } from "@/store/auth-store";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => mocks,
}));

function renderGuard() {
  return render(
    <AuthGuard>
      <div>Protected dashboard</div>
    </AuthGuard>
  );
}

describe("AuthGuard", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useAuthStore.setState({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isInitialized: false,
    });
  });

  it("displays a loading state during initialization", () => {
    renderGuard();

    expect(screen.getByRole("status")).toHaveTextContent(
      "Verifying your session..."
    );

    expect(
      screen.queryByText("Protected dashboard")
    ).not.toBeInTheDocument();

    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("redirects unauthenticated users to login", () => {
    useAuthStore.setState({
      isInitialized: true,
    });

    renderGuard();

    expect(mocks.replace).toHaveBeenCalledWith("/login");

    expect(screen.getByRole("status")).toHaveTextContent(
      "Redirecting to login..."
    );

    expect(
      screen.queryByText("Protected dashboard")
    ).not.toBeInTheDocument();
  });

  it("renders protected content for authenticated users", () => {
    useAuthStore.setState({
      isInitialized: true,
      isAuthenticated: true,
    });

    renderGuard();

    expect(
      screen.getByText("Protected dashboard")
    ).toBeInTheDocument();

    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("blocks protected content when authentication is cleared", () => {
    useAuthStore.setState({
      isInitialized: true,
      isAuthenticated: true,
    });

    renderGuard();

    expect(
      screen.getByText("Protected dashboard")
    ).toBeInTheDocument();

    act(() => {
      useAuthStore.getState().clearAuth();
    });

    expect(
      screen.queryByText("Protected dashboard")
    ).not.toBeInTheDocument();

    expect(mocks.replace).toHaveBeenCalledWith("/login");
  });

  it("renders protected content after session restoration", () => {
    renderGuard();

    expect(screen.getByRole("status")).toBeInTheDocument();

    act(() => {
      useAuthStore.setState({
        isInitialized: true,
        isAuthenticated: true,
      });
    });

    expect(
      screen.getByText("Protected dashboard")
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("status")
    ).not.toBeInTheDocument();

    expect(mocks.replace).not.toHaveBeenCalled();
  });
});