import axios from "axios";
import type { ApiErrorResponse } from "@/types";

export function getApiErrorMessage(
  error: unknown
): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    if (!error.response) {
      return "Unable to connect to the server. Please try again.";
    }

    switch (error.response.status) {
      case 400:
        return "Please check the information you entered.";

      case 401:
        return "Authentication required or invalid credentials.";

      case 403:
        return "You do not have permission to perform this action.";

      case 404:
        return "The requested resource was not found.";

      case 409:
        if (error.config?.url === "/auth/register") {
          return "An account with this email already exists.";
        }

        return "A conflict occurred. Refresh the data and try again.";
        
      case 429:
        return "Too many requests. Please try again later.";

      default:
        return "Something went wrong. Please try again.";
    }
  }

  return "An unexpected error occurred.";
}