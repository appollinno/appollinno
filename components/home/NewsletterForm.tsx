"use client";

import { useId, useState } from "react";

export function NewsletterForm() {
  const inputId = useId();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );
  const [email, setEmail] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="flex w-full flex-col gap-3 sm:flex-row">
        <label htmlFor={inputId} className="sr-only">
          Email address
        </label>
        <input
          id={inputId}
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-none border border-cream/60 bg-transparent px-4 py-3 text-base text-cream outline-none transition-colors placeholder:text-cream/65 focus-visible:border-caramel focus-visible:ring-1 focus-visible:ring-caramel"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="shrink-0 bg-caramel px-6 py-3 text-sm font-semibold uppercase tracking-wide text-charcoal transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {status === "loading" ? "Joining…" : "Subscribe"}
        </button>
      </div>
      <p role="status" className="mt-3 min-h-5 text-sm text-cream">
        {status === "success" && "You're on the list — welcome to Appollo."}
        {status === "error" && "Something went wrong, please try again."}
      </p>
    </form>
  );
}
