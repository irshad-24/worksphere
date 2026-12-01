import { describe, it, expect } from "vitest";

import { getApiErrorMessage } from "@/lib/api-error";

describe("API error handling", () => {
  const statusCases: [number, string][] = [
    [
      400,
      "Please check the information you entered.",
    ],
    [
      401,
      "Authentication required or invalid credentials.",
    ],
    [
      403,
      "You do not have permission to perform this action.",
    ],
    [
      404,
      "The requested resource was not found.",
    ],
    [
      409,
      "A conflict occurred. Refresh the data and try again.",
    ],
    [
      429,
      "Too many requests. Please try again later.",
    ],
    [
      500,
      "Something went wrong. Please try again.",
    ],
  ];

  it.each(statusCases)(
    "returns a safe message for HTTP %s",
    (status, expected) => {
      const error = {
        isAxiosError: true,
        response: {
          status,
          data: {
            message: "Sensitive internal information",
          },
        },
      };

      const result = getApiErrorMessage(error);

      expect(result).toBe(expected);

      expect(result).not.toContain(
        "Sensitive internal information"
      );
    }
  );

  it("handles duplicate registration email errors", () => {
    const error = {
      isAxiosError: true,
      config: {
        url: "/auth/register",
      },
      response: {
        status: 409,
      },
    };

    expect(
      getApiErrorMessage(error)
    ).toBe(
      "An account with this email already exists."
    );
  });

  it("handles network errors without a response", () => {
    const error = {
      isAxiosError: true,
      message: "Network Error",
    };

    expect(
      getApiErrorMessage(error)
    ).toBe(
      "Unable to connect to the server. Please try again."
    );
  });

  it("handles unexpected non-Axios errors safely", () => {
    const error = new Error(
      "Sensitive internal stack trace"
    );

    expect(
      getApiErrorMessage(error)
    ).toBe("An unexpected error occurred.");
  });
});