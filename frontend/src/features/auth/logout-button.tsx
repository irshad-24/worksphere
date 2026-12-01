"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth-store";
import { useOrganizationStore } from "@/store/organization-store";

export function LogoutButton() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const clearAuth = useAuthStore(
    (state) => state.clearAuth
  );

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);

    try {
      await authService.logout();

      await queryClient.cancelQueries();

      queryClient.clear();

      useOrganizationStore.getState().clearOrganization();

      clearAuth();

      toast.success("Logged out successfully");

      router.replace("/login");
    } catch {
      toast.error(
        "Unable to log out. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <Button
      variant="outline"
      onClick={handleLogout}
      disabled={isLoggingOut}
    >
      {isLoggingOut ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <LogOut className="mr-2 h-4 w-4" />
      )}

      {isLoggingOut ? "Signing out..." : "Logout"}
    </Button>
  );
}