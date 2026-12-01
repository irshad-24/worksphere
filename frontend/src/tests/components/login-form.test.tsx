import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

import {
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import { LoginForm } from "@/features/auth/login-form";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth-store";

import type { AuthResponse } from "@/types";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  success: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mocks.replace,
  }),
}));

vi.mock("sonner", () => ({
  toast: {
    success: mocks.success,
  },
}));

vi.mock("@/services/auth.service", () => ({
  authService: {
    login: vi.fn(),
  },
}));

const mockAuthResponse: AuthResponse = {
  user: {
    id: "user-001",
    name: "Test User",
    email: "test@worksphere.com",
    platformRole: "USER",
    isActive: true,
    createdAt: "2026-11-30T10:00:00.000Z",
  },
  accessToken: "mock-access-token",
};

function renderLoginForm() {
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

  const user = userEvent.setup();

  render(
    <QueryClientProvider client={queryClient}>
      <LoginForm />
    </QueryClientProvider>
  );

  return { user, queryClient };
}

async function fillLoginForm(
  user: ReturnType<typeof userEvent.setup>
) {
  await user.type(
    screen.getByLabelText(/^email address$/i),
    "test@worksphere.com"
  );

  await user.type(
    screen.getByLabelText(/^password$/i),
    "TestPassword123"
  );
}

describe("LoginForm", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    useAuthStore.setState({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isInitialized: true,
    });
  });

  it("renders the login form", () => {
    renderLoginForm();

    expect(
      screen.getByRole("heading", {
        name: "Welcome back",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/^email address$/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/^password$/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: /^sign in$/i,
      })
    ).toBeEnabled();
  });

  it("provides a registration link", () => {
    renderLoginForm();

    expect(
      screen.getByRole("link", {
        name: /create account/i,
      })
    ).toHaveAttribute("href", "/register");
  });

  it("rejects empty form submissions", async () => {
    const { user } = renderLoginForm();

    await user.click(
      screen.getByRole("button", {
        name: /^sign in$/i,
      })
    );

    expect(
      await screen.findByText(
        "Enter a valid email address"
      )
    ).toBeInTheDocument();

    expect(
      screen.getByText("Password is required")
    ).toBeInTheDocument();

    expect(authService.login).not.toHaveBeenCalled();
  });

  it("rejects invalid email addresses", async () => {
    const { user } = renderLoginForm();

    await user.type(
      screen.getByLabelText(/^email address$/i),
      "invalid-email"
    );

    await user.type(
      screen.getByLabelText(/^password$/i),
      "TestPassword123"
    );

    await user.click(
      screen.getByRole("button", {
        name: /^sign in$/i,
      })
    );

    expect(
      await screen.findByText(
        "Enter a valid email address"
      )
    ).toBeInTheDocument();

    expect(authService.login).not.toHaveBeenCalled();
  });

  it("rejects a missing password", async () => {
    const { user } = renderLoginForm();

    await user.type(
      screen.getByLabelText(/^email address$/i),
      "test@worksphere.com"
    );

    await user.click(
      screen.getByRole("button", {
        name: /^sign in$/i,
      })
    );

    expect(
      await screen.findByText("Password is required")
    ).toBeInTheDocument();

    expect(authService.login).not.toHaveBeenCalled();
  });

  it("authenticates the user and redirects after successful login", async () => {
    vi.mocked(authService.login).mockResolvedValue(
      mockAuthResponse
    );

    const { user, queryClient } = renderLoginForm();

    queryClient.setQueryData(
      ["previous-session"],
      { sensitive: true }
    );

    await fillLoginForm(user);

    await user.click(
      screen.getByRole("button", {
        name: /^sign in$/i,
      })
    );

    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith({
        email: "test@worksphere.com",
        password: "TestPassword123",
      });

      expect(mocks.replace).toHaveBeenCalledWith(
        "/dashboard"
      );
    });

    expect(
      useAuthStore.getState().isAuthenticated
    ).toBe(true);

    expect(
      useAuthStore.getState().user
    ).toEqual(mockAuthResponse.user);

    expect(
      useAuthStore.getState().accessToken
    ).toBe("mock-access-token");

    expect(
      queryClient.getQueryData(["previous-session"])
    ).toBeUndefined();

    expect(mocks.success).toHaveBeenCalledWith(
      "Logged in successfully"
    );
  });

  it("displays a safe error for invalid credentials", async () => {
    vi.mocked(authService.login).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 401,
      },
    });

    const { user } = renderLoginForm();

    await fillLoginForm(user);

    await user.click(
      screen.getByRole("button", {
        name: /^sign in$/i,
      })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "Authentication required or invalid credentials."
    );

    expect(
      useAuthStore.getState().isAuthenticated
    ).toBe(false);

    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("displays a safe server error", async () => {
    vi.mocked(authService.login).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 500,
        data: {
          message: "Internal database stack trace",
        },
      },
    });

    const { user } = renderLoginForm();

    await fillLoginForm(user);

    await user.click(
      screen.getByRole("button", {
        name: /^sign in$/i,
      })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "Something went wrong. Please try again."
    );

    expect(
      screen.queryByText("Internal database stack trace")
    ).not.toBeInTheDocument();

    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("handles network connection failures", async () => {
    vi.mocked(authService.login).mockRejectedValue({
      isAxiosError: true,
    });

    const { user } = renderLoginForm();

    await fillLoginForm(user);

    await user.click(
      screen.getByRole("button", {
        name: /^sign in$/i,
      })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "Unable to connect to the server. Please try again."
    );
  });

  it("disables submission while login is in progress", async () => {
    let resolveLogin!: (value: AuthResponse) => void;

    vi.mocked(authService.login).mockImplementation(
      () =>
        new Promise<AuthResponse>((resolve) => {
          resolveLogin = resolve;
        })
    );

    const { user } = renderLoginForm();

    await fillLoginForm(user);

    await user.click(
      screen.getByRole("button", {
        name: /^sign in$/i,
      })
    );

    const loadingButton = await screen.findByRole(
      "button",
      {
        name: /signing in/i,
      }
    );

    expect(loadingButton).toBeDisabled();

    expect(
      screen.getByLabelText(/^email address$/i)
    ).toBeDisabled();

    expect(
      screen.getByLabelText(/^password$/i)
    ).toBeDisabled();

    await user.click(loadingButton);

    expect(authService.login).toHaveBeenCalledTimes(1);

    resolveLogin(mockAuthResponse);

    await waitFor(() => {
      expect(mocks.replace).toHaveBeenCalledWith(
        "/dashboard"
      );
    });
  });

  it("disables login while session initialization is pending", () => {
    useAuthStore.setState({
      isInitialized: false,
    });

    renderLoginForm();

    expect(
      screen.getByRole("button", {
        name: /checking session/i,
      })
    ).toBeDisabled();

    expect(authService.login).not.toHaveBeenCalled();
  });
});