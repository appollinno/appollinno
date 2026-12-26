import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = { title: "Sign In" };

export default function LoginPage() {
  return (
    <AuthShell title="Sign In" intro="Welcome back to Appollo.">
      <AuthForm mode="login" />
    </AuthShell>
  );
}
