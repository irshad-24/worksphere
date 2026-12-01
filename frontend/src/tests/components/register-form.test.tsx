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

import { RegisterForm } from "@/features/auth/register-form";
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
    register: vi.fn(),
  },
}));

const mockAuthResponse: AuthResponse = {
  user: {
    id: "user-002",
    name: "New User",
    email: "new@worksphere.com",
    platformRole: "USER",
    isActive: true,
    createdAt: "2026-11-30T10:00:00.000Z",
  },
  accessToken: "mock-registration-token",
};

const validRegistration = {
  name: "New User",
  email: "new@worksphere.com",
  password: "TestPassword123",
  confirmPassword: "TestPassword123",
};

function renderRegisterForm() {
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
      <RegisterForm />
    </QueryClientProvider>
  );

  return { user, queryClient };
}

async function fillRegistrationForm(
  user: ReturnType<typeof userEvent.setup>,
  overrides: Partial<typeof validRegistration> = {}
) {
  const data = {
    ...validRegistration,
    ...overrides,
  };

  await user.type(
    screen.getByLabelText(/^full name$/i),
    data.name
  );

  await user.type(
    screen.getByLabelText(/^email address$/i),
    data.email
  );

  await user.type(
    screen.getByLabelText(/^password$/i),
    data.password
  );

  await user.type(
    screen.getByLabelText(/^confirm password$/i),
    data.confirmPassword
  );
}

describe("RegisterForm", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    useAuthStore.setState({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isInitialized: true,
    });
  });

  it("renders all registration fields", () => {
    renderRegisterForm();

    expect(
      screen.getByRole("heading", {
        name: "Create your account",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/^full name$/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/^email address$/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/^password$/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/^confirm password$/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", {
        name: /^sign in$/i,
      })
    ).toHaveAttribute("href", "/login");
  });

  it("rejects empty form submissions", async () => {
    const { user } = renderRegisterForm();

    await user.click(
      screen.getByRole("button", {
        name: /^create account$/i,
      })
    );

    expect(
      await screen.findByText(
        "Name must contain at least 2 characters"
      )
    ).toBeInTheDocument();

    expect(
      screen.getByText("Enter a valid email address")
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "Password must contain at least 8 characters"
      )
    ).toBeInTheDocument();

    expect(
      authService.register
    ).not.toHaveBeenCalled();
  });

  it("rejects invalid email addresses", async () => {
    const { user } = renderRegisterForm();

    await fillRegistrationForm(user, {
      email: "invalid-email",
    });

    await user.click(
      screen.getByRole("button", {
        name: /^create account$/i,
      })
    );

    expect(
      await screen.findByText(
        "Enter a valid email address"
      )
    ).toBeInTheDocument();

    expect(
      authService.register
    ).not.toHaveBeenCalled();
  });

  it("rejects weak passwords", async () => {
    const { user } = renderRegisterForm();

    await fillRegistrationForm(user, {
      password: "password123",
      confirmPassword: "password123",
    });

    await user.click(
      screen.getByRole("button", {
        name: /^create account$/i,
      })
    );

    expect(
      await screen.findByText(
        "Include an uppercase letter"
      )
    ).toBeInTheDocument();

    expect(
      authService.register
    ).not.toHaveBeenCalled();
  });

  it("rejects mismatched passwords", async () => {
    const { user } = renderRegisterForm();

    await fillRegistrationForm(user, {
      confirmPassword: "DifferentPassword123",
    });

    await user.click(
      screen.getByRole("button", {
        name: /^create account$/i,
      })
    );

    expect(
      await screen.findByText("Passwords do not match")
    ).toBeInTheDocument();

    expect(
      authService.register
    ).not.toHaveBeenCalled();
  });

  it("registers and authenticates the user successfully", async () => {
    vi.mocked(authService.register).mockResolvedValue(
      mockAuthResponse
    );

    const { user, queryClient } = renderRegisterForm();

    queryClient.setQueryData(
      ["previous-session"],
      { sensitive: true }
    );

    await fillRegistrationForm(user);

    await user.click(
      screen.getByRole("button", {
        name: /^create account$/i,
      })
    );

    await waitFor(() => {
      expect(
        authService.register
      ).toHaveBeenCalledWith({
        name: "New User",
        email: "new@worksphere.com",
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
    ).toBe("mock-registration-token");

    expect(
      queryClient.getQueryData(["previous-session"])
    ).toBeUndefined();

    expect(mocks.success).toHaveBeenCalledWith(
      "Account created successfully"
    );
  });

  it("displays a duplicate email error", async () => {
    vi.mocked(authService.register).mockRejectedValue({
      isAxiosError: true,
      config: {
        url: "/auth/register",
      },
      response: {
        status: 409,
      },
    });

    const { user } = renderRegisterForm();

    await fillRegistrationForm(user);

    await user.click(
      screen.getByRole("button", {
        name: /^create account$/i,
      })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "An account with this email already exists."
    );

    expect(
      useAuthStore.getState().isAuthenticated
    ).toBe(false);

    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("displays a safe server error", async () => {
    vi.mocked(authService.register).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 500,
        data: {
          message: "Internal database stack trace",
        },
      },
    });

    const { user } = renderRegisterForm();

    await fillRegistrationForm(user);

    await user.click(
      screen.getByRole("button", {
        name: /^create account$/i,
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
    vi.mocked(authService.register).mockRejectedValue({
      isAxiosError: true,
    });

    const { user } = renderRegisterForm();

    await fillRegistrationForm(user);

    await user.click(
      screen.getByRole("button", {
        name: /^create account$/i,
      })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "Unable to connect to the server. Please try again."
    );
  });

  it("prevents duplicate submissions during registration", async () => {
    let resolveRegistration!: (
      value: AuthResponse
    ) => void;

    vi.mocked(authService.register).mockImplementation(
      () =>
        new Promise<AuthResponse>((resolve) => {
          resolveRegistration = resolve;
        })
    );

    const { user } = renderRegisterForm();

    await fillRegistrationForm(user);

    await user.click(
      screen.getByRole("button", {
        name: /^create account$/i,
      })
    );

    const loadingButton = await screen.findByRole(
      "button",
      {
        name: /creating account/i,
      }
    );

    expect(loadingButton).toBeDisabled();

    expect(
      screen.getByLabelText(/^full name$/i)
    ).toBeDisabled();

    expect(
      screen.getByLabelText(/^email address$/i)
    ).toBeDisabled();

    expect(
      screen.getByLabelText(/^password$/i)
    ).toBeDisabled();

    expect(
      screen.getByLabelText(/^confirm password$/i)
    ).toBeDisabled();

    await user.click(loadingButton);

    expect(
      authService.register
    ).toHaveBeenCalledTimes(1);

    resolveRegistration(mockAuthResponse);

    await waitFor(() => {
      expect(mocks.replace).toHaveBeenCalledWith(
        "/dashboard"
      );
    });
  });

  it("disables registration while checking the session", () => {
    useAuthStore.setState({
      isInitialized: false,
    });

    renderRegisterForm();

    expect(
      screen.getByRole("button", {
        name: /checking session/i,
      })
    ).toBeDisabled();

    expect(
      authService.register
    ).not.toHaveBeenCalled();
  });
});