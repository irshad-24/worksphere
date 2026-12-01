import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth/register-form";

export const metadata: Metadata = {
  title: "Create Account | WorkSphere",
};

export default function RegisterPage() {
  return <RegisterForm />;
}