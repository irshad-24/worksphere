"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/forms/password-input";

import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth-store";
import { getApiErrorMessage } from "@/lib/api-error";

import {
  loginSchema,
  type LoginFormInput,
} from "@/validators/auth.validator";

export function LoginForm() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const setAuth = useAuthStore((state) => state.setAuth);
  const isInitialized = useAuthStore(
    (state) => state.isInitialized
  );

  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: LoginFormInput) {
    setServerError("");

    try {
      const result = await authService.login(data);

      queryClient.clear();

      setAuth(result.user, result.accessToken);

      toast.success("Logged in successfully");

      router.replace("/dashboard");
    } catch (error) {
      setServerError(getApiErrorMessage(error));
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back
        </h1>

        <p className="text-muted-foreground">
          Sign in to your WorkSphere workspace.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
        noValidate
      >
        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {serverError}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>

          <Input
            id="email"
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            aria-invalid={!!errors.email}
            aria-describedby={
              errors.email ? "email-error" : undefined
            }
            disabled={isSubmitting}
            {...register("email")}
          />

          {errors.email && (
            <p
              id="email-error"
              className="text-sm text-red-600"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>

          <PasswordInput
            id="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            aria-describedby={
              errors.password ? "password-error" : undefined
            }
            disabled={isSubmitting}
            {...register("password")}
          />

          {errors.password && (
            <p
              id="password-error"
              className="text-sm text-red-600"
            >
              {errors.password.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          className="h-11 w-full"
          disabled={isSubmitting || !isInitialized}
        >
          {isSubmitting && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          )}

          {isSubmitting
            ? "Signing in..."
            : !isInitialized
              ? "Checking session..."
              : "Sign in"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-blue-600 hover:underline"
        >
          Create account
        </Link>
      </p>
    </div>
  );
}