"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { organizationService } from "@/services/organization.service";
import { useOrganizationStore } from "@/store/organization-store";
import { useAuthStore } from "@/store/auth-store";
import { getApiErrorMessage } from "@/lib/api-error";

import {
  createOrganizationSchema,
  type CreateOrganizationFormInput,
} from "@/validators/organization.validator";

export function CreateOrganizationForm({
  onSuccess,
}: {
  onSuccess?: () => void;
}) {
  const queryClient = useQueryClient();

  const user = useAuthStore((state) => state.user);

  const setActiveOrganization = useOrganizationStore(
    (state) => state.setActiveOrganization
  );

  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateOrganizationFormInput>({
    resolver: zodResolver(createOrganizationSchema),
    defaultValues: {
      name: "",
      slug: "",
    },
  });

  async function onSubmit(
    data: CreateOrganizationFormInput
  ) {
    setServerError("");

    try {
      const organization =
        await organizationService.createOrganization(data);

      await queryClient.invalidateQueries({
        queryKey: ["organizations", user?.id],
      });

      setActiveOrganization(organization.id);

      toast.success("Organization created successfully");

      reset();

      onSuccess?.();
    } catch (error) {
      setServerError(getApiErrorMessage(error));
    }
  }

  return (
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
        <Label htmlFor="organization-name">
          Organization name
        </Label>

        <Input
          id="organization-name"
          placeholder="e.g. Digital Innovations"
          disabled={isSubmitting}
          aria-invalid={!!errors.name}
          aria-describedby={
            errors.name ? "organization-name-error" : undefined
          }
          {...register("name")}
        />

        {errors.name && (
          <p
            id="organization-name-error"
            className="text-sm text-red-600"
          >
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="organization-slug">
          Organization slug
        </Label>

        <Input
          id="organization-slug"
          placeholder="digital-innovations"
          disabled={isSubmitting}
          aria-invalid={!!errors.slug}
          aria-describedby={
            errors.slug ? "organization-slug-error" : "slug-hint"
          }
          {...register("slug")}
        />

        <p
          id="slug-hint"
          className="text-xs text-muted-foreground"
        >
          A unique identifier for your workspace.
        </p>

        {errors.slug && (
          <p
            id="organization-slug-error"
            className="text-sm text-red-600"
          >
            {errors.slug.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        )}

        {isSubmitting
          ? "Creating organization..."
          : "Create organization"}
      </Button>
    </form>
  );
}