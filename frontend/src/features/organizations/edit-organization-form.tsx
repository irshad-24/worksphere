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
import { getApiErrorMessage } from "@/lib/api-error";
import { useAuthStore } from "@/store/auth-store";

import {
  updateOrganizationSchema,
  type UpdateOrganizationFormInput,
} from "@/validators/organization.validator";

import type { Organization } from "@/types";

export function EditOrganizationForm({
  organization,
  onSuccess,
}: {
  organization: Organization;
  onSuccess?: () => void;
}) {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdateOrganizationFormInput>({
    resolver: zodResolver(updateOrganizationSchema),
    defaultValues: {
      name: organization.name,
    },
  });

  async function onSubmit(
    data: UpdateOrganizationFormInput
  ) {
    setServerError("");

    try {
      await organizationService.updateOrganization(
        organization.id,
        data
      );

      await queryClient.invalidateQueries({
        queryKey: ["organizations", user?.id],
      });

      toast.success("Organization updated successfully");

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
        <Label htmlFor="edit-organization-name">
          Organization name
        </Label>

        <Input
          id="edit-organization-name"
          disabled={isSubmitting}
          aria-invalid={!!errors.name}
          aria-describedby={
            errors.name ? "edit-name-error" : undefined
          }
          {...register("name")}
        />

        {errors.name && (
          <p
            id="edit-name-error"
            className="text-sm text-red-600"
          >
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="edit-organization-slug">
          Organization slug
        </Label>

        <Input
          id="edit-organization-slug"
          value={organization.slug}
          readOnly
        />

        <p className="text-xs text-muted-foreground">
          The workspace identifier cannot be changed.
        </p>
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        )}

        {isSubmitting ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}