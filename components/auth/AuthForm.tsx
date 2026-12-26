"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Field, FormError } from "@/components/ui/Field";

interface AuthFormProps {
  mode: "login" | "register";
}

export function AuthForm({ mode }: AuthFormProps) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/auth/${mode === "login" ? "login" : "register"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      // A hard navigation (not router.push) so the destination is always a
      // fresh server render — the client Router Cache can otherwise serve
      // a stale "signed out" response for /account if it was prefetched
      // (e.g. via the Navbar's account link) before this login/register.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/account";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {mode === "register" && (
        <Field label="Full name" value={form.name} onChange={set("name")} required autoComplete="name" />
      )}
      <Field label="Email" type="email" value={form.email} onChange={set("email")} required autoComplete="email" />
      <Field
        label="Password"
        type="password"
        value={form.password}
        onChange={set("password")}
        required
        minLength={8}
        autoComplete={mode === "login" ? "current-password" : "new-password"}
      />
      {error && <FormError>{error}</FormError>}
      <Button type="submit" size="lg" disabled={loading} className="w-full">
        {loading ? "Please wait…" : mode === "login" ? "Sign In" : "Create Account"}
      </Button>
      <p className="text-sm text-foreground-muted">
        {mode === "login" ? (
          <>
            New to Appollo?{" "}
            <Link href="/register" className="underline">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="underline">
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
