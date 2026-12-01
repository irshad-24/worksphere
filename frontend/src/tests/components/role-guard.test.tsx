import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { RoleGuard } from "@/features/auth/role-guard";
import { useAuthStore } from "@/store/auth-store";

import type { User, Role, PlatformRole } from "@/types";

const mocks = vi.hoisted(() => ({
  useOrganizations: vi.fn(),
  refetch: vi.fn(),
}));

vi.mock("@/hooks/use-organizations", () => ({
  useOrganizations: mocks.useOrganizations,
}));

const mockUser: User = {
  id: "user-001",
  name: "Test User",
  email: "test@worksphere.com",
  platformRole: "USER",
  isActive: true,
  createdAt: "2026-11-30T10:00:00.000Z",
};

function setOrganization(
  activeRole: Role | null,
  isLoading = false,
  isError = false
) {
  mocks.useOrganizations.mockReturnValue({
    activeRole,
    isLoading,
    isError,
    refetch: mocks.refetch,
  });
}

function renderGuard(
  allowedRoles?: Role[],
  allowedPlatformRoles?: PlatformRole[]
) {
  return render(
    <RoleGuard
      allowedRoles={allowedRoles}
      allowedPlatformRoles={allowedPlatformRoles}
    >
      <div>Restricted workspace content</div>
    </RoleGuard>
  );
}

function expectAccessAllowed() {
  expect(
    screen.getByText("Restricted workspace content")
  ).toBeInTheDocument();
}

function expectAccessDenied() {
  expect(
    screen.getByRole("heading", {
      name: "Access denied",
    })
  ).toBeInTheDocument();

  expect(
    screen.queryByText("Restricted workspace content")
  ).not.toBeInTheDocument();
}

describe("RoleGuard", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    useAuthStore.setState({
      user: mockUser,
      accessToken: "mock-access-token",
      isAuthenticated: true,
      isInitialized: true,
    });

    setOrganization("OWNER");
  });

  it("displays a loader while authentication initializes", () => {
    useAuthStore.setState({
      isInitialized: false,
    });

    renderGuard(["OWNER"]);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Checking permissions"
    );

    expect(
      screen.queryByText("Restricted workspace content")
    ).not.toBeInTheDocument();
  });

  it("displays a loader while organization permissions load", () => {
    setOrganization(null, true);

    renderGuard(["OWNER"]);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Checking permissions"
    );
  });

  it("denies unauthenticated users", () => {
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
    });

    renderGuard(["OWNER"]);

    expect(
      screen.getByRole("heading", {
        name: "Authentication required",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", {
        name: "Go to login",
      })
    ).toHaveAttribute("href", "/login");
  });

  it("denies access when authenticated user information is missing", () => {
    useAuthStore.setState({
      user: null,
      isAuthenticated: true,
    });

    renderGuard(["OWNER"]);

    expect(
      screen.getByRole("heading", {
        name: "Authentication required",
      })
    ).toBeInTheDocument();
  });

  it("allows authorized organization owners", () => {
    setOrganization("OWNER");

    renderGuard(["OWNER"]);

    expectAccessAllowed();
  });

  it("allows authorized project managers", () => {
    setOrganization("MANAGER");

    renderGuard(["OWNER", "MANAGER"]);

    expectAccessAllowed();
  });

  it("denies unauthorized team members", () => {
    setOrganization("MEMBER");

    renderGuard(["OWNER", "MANAGER"]);

    expectAccessDenied();
  });

  it("denies unauthorized auditors", () => {
    setOrganization("AUDITOR");

    renderGuard(["OWNER", "MANAGER"]);

    expectAccessDenied();
  });

  it("denies users without organization membership", () => {
    setOrganization(null);

    renderGuard(["OWNER", "MANAGER"]);

    expectAccessDenied();
  });

  it("allows members on pages that permit member access", () => {
    setOrganization("MEMBER");

    renderGuard(["OWNER", "MANAGER", "MEMBER", "AUDITOR"]);

    expectAccessAllowed();
  });

  it("allows platform administrators on administration pages", () => {
    useAuthStore.setState({
      user: {
        ...mockUser,
        platformRole: "PLATFORM_ADMIN",
      },
    });

    setOrganization(null);

    renderGuard(undefined, ["PLATFORM_ADMIN"]);

    expectAccessAllowed();
  });

  it("denies normal users access to administration pages", () => {
    renderGuard(undefined, ["PLATFORM_ADMIN"]);

    expectAccessDenied();
  });

  it("displays a safe error when permission verification fails", () => {
    setOrganization(null, false, true);

    renderGuard(["OWNER"]);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Unable to verify workspace permissions."
    );

    expect(
      screen.queryByText("Restricted workspace content")
    ).not.toBeInTheDocument();
  });

  it("retries organization permission verification", async () => {
    setOrganization(null, false, true);

    const user = userEvent.setup();

    renderGuard(["OWNER"]);

    await user.click(
      screen.getByRole("button", {
        name: "Retry",
      })
    );

    expect(mocks.refetch).toHaveBeenCalledTimes(1);
  });

  it("allows authenticated users when no role restrictions exist", () => {
    setOrganization(null);

    renderGuard();

    expectAccessAllowed();
  });

  it("requires both platform and organization permissions when specified", () => {
    useAuthStore.setState({
      user: {
        ...mockUser,
        platformRole: "PLATFORM_ADMIN",
      },
    });

    setOrganization("MEMBER");

    renderGuard(["OWNER"], ["PLATFORM_ADMIN"]);

    expectAccessDenied();
  });
});