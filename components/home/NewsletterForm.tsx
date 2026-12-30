"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

interface NewsletterFormProps {
  variant?: "light" | "dark";
}

export function NewsletterForm({ variant = "light" }: NewsletterFormProps) {
  const inputId = useId();
  const messageId = useId();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        setStatus("error");
        setMessage((await res.json()).error);
        return;
      }
      setStatus("success");
      setMessage("You're on the list — welcome to Appollo.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    }
  }

  const dark = variant === "dark";

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md" noValidate>
      <div className="flex flex-col gap-3 sm:flex-row">
      <label htmlFor={inputId} className="sr-only">
        Email address
      </label>
      <input
        id={inputId}
        type="email"
        required
        placeholder="you@example.com"
        aria-invalid={status === "error"}
        aria-describedby={messageId}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className={cn(
          "w-full border px-4 py-3 text-sm transition-colors",
          dark
            ? "border-cream/45 bg-transparent text-cream placeholder:text-cream/65 focus-visible:border-caramel"
            : "border-control bg-background text-foreground placeholder:text-foreground-muted focus-visible:border-primary"
        )}
      />
      <Button
        type="submit"
        variant={dark ? "accent" : "primary"}
        disabled={status === "loading"}
        className="shrink-0"
      >
        {status === "loading" ? "Joining…" : "Subscribe"}
      </Button>
      </div>
      <p
        id={messageId}
        role="status"
        className={cn(
          "mt-2 min-h-5 text-left text-sm",
          status === "error"
            ? dark ? "text-[#f2978f]" : "text-danger"
            : dark ? "text-caramel" : "text-accent"
        )}
      >
        {message}
      </p>
    </form>
  );
}
