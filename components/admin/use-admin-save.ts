"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Errors } from "@/lib/catalog-input";

type Status = { kind: "idle" | "saving" | "saved" } | { kind: "error"; message: string };

/** Sends an admin form, and keeps track of what to tell the person. */
export function useAdminSave() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<Errors>({});

  async function save<T>(method: "POST" | "PUT" | "DELETE", url: string, body?: unknown) {
    setStatus({ kind: "saving" });
    setErrors({});
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.errors ?? {});
        const message = res.status === 403 ? "You've been signed out. Please sign in again." : data.error;
        setStatus({ kind: "error", message });
        return null;
      }
      setStatus({ kind: "saved" });
      router.refresh();
      return (data.saved ?? true) as T;
    } catch {
      setStatus({ kind: "error", message: "Couldn't save. Check your connection and try again." });
      return null;
    }
  }

  /** Call when a field changes, so "Saved" never describes unsaved edits. */
  const edited = () => setStatus((s) => (s.kind === "saving" ? s : { kind: "idle" }));

  return { save, status, errors, edited };
}
