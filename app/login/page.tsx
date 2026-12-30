import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";
import { Container } from "@/components/ui/Container";
import { PageTransition } from "@/components/motion/PageTransition";

export const metadata: Metadata = { title: "Sign In" };

export default function LoginPage() {
  return (
    <PageTransition>
      <Container size="md" className="py-page">
        <h1 className="text-center type-section">Sign In</h1>
        <p className="mt-2 text-center text-sm text-foreground-muted">
          Welcome back to Appollo.
        </p>
        <div className="mt-8">
          <AuthForm mode="login" />
        </div>
      </Container>
    </PageTransition>
  );
}
