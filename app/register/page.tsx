import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = { title: "Create Account" };

export default function RegisterPage() {
  return (
    <AuthShell title="Create Account" intro="Join Appollo for faster checkout and order tracking.">
      <AuthForm mode="register" />
    </AuthShell>
  );
}
