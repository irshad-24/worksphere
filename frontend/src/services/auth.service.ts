import api from "@/lib/api";

import type {
  ApiResponse,
  AuthResponse,
  User,
} from "@/types";

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export const authService = {
  async login(input: LoginInput) {
    const response = await api.post<
      ApiResponse<AuthResponse>
    >("/auth/login", input);

    return response.data.data;
  },

  async register(input: RegisterInput) {
    const response = await api.post<
      ApiResponse<AuthResponse>
    >("/auth/register", input);

    return response.data.data;
  },

  async refresh() {
    const response = await api.post<
      ApiResponse<AuthResponse>
    >("/auth/refresh");

    return response.data.data;
  },

  async logout() {
    await api.post("/auth/logout");
  },

  async getCurrentUser() {
    const response = await api.get<ApiResponse<User>>(
      "/auth/me"
    );

    return response.data.data;
  },
};