"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";

export default function AdminLoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Login failed");
      if (data.user.role !== "admin") {
        throw new Error("This account does not have admin access.");
      }
      // Hard navigation — see AuthForm.tsx for why (avoids a stale
      // Router Cache entry for /admin from before this login).
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/admin";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="on-dark flex min-h-screen items-center justify-center bg-charcoal px-5 text-cream">
      <div className="w-full max-w-sm">
        <p className="text-center font-display text-2xl">Appollo Admin</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <Field
            label="Email"
            tone="inverse"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          />
          <Field
            label="Password"
            tone="inverse"
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          />
          {error && <p className="text-sm text-[#f2978f]">{error}</p>}
          <Button type="submit" variant="accent" disabled={loading} className="w-full">
            {loading ? "Signing in…" : "Sign In"}
          </Button>
        </form>
        {process.env.NODE_ENV !== "production" && (
        <p className="mt-6 text-center text-xs text-cream/65">
          Development only: password is ADMIN_SEED_PASSWORD, or
          AppolloAdmin!2026 if that is not set.
        </p>
        )}
      </div>
    </div>
  );
}
