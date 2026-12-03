"use client";
import { Trash2 } from "lucide-react";

export function ConfirmDelete({ action, label }: { action: () => Promise<void>; label: string }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Apagar ${label}? Esta acção não pode ser desfeita.`)) e.preventDefault();
      }}
    >
      <button className="btn-danger">
        <Trash2 className="size-4" aria-hidden /> Apagar
      </button>
    </form>
  );
}
