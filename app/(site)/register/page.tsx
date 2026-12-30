import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";
import { Container } from "@/components/ui/Container";
import { PageTransition } from "@/components/motion/PageTransition";

export const metadata: Metadata = { title: "Create Account" };

export default function RegisterPage() {
  return (
    <PageTransition>
      <Container size="md" className="py-page">
        <h1 className="text-center type-section">Create Account</h1>
        <p className="mt-2 text-center text-sm text-foreground-muted">
          Join Appollo for faster checkout and order tracking.
        </p>
        <div className="mt-8">
          <AuthForm mode="register" />
        </div>
      </Container>
    </PageTransition>
  );
}
