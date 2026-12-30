"use client";

import { useState } from "react";
import { SaveBar } from "@/components/admin/SaveBar";
import { useAdminSave } from "@/components/admin/use-admin-save";
import { Field } from "@/components/ui/Field";
import type { Coupon } from "@/lib/types";

const BLANK = { code: "", percent: "10", expiresOn: "" };

export function CouponManager({ coupons, today }: { coupons: Coupon[]; today: string }) {
  const { save, status, errors, edited } = useAdminSave();
  const [form, setForm] = useState(BLANK);

  const text = (field: keyof typeof form) => ({
    value: form[field],
    error: errors[field],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
      edited();
    },
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const saved = await save<Coupon>("PUT", "/api/admin/coupons", {
      code: form.code,
      percent: /^\d+$/.test(form.percent) ? Number(form.percent) : NaN,
      expiresOn: form.expiresOn || null,
      active: true,
    });
    if (saved) setForm(BLANK);
  }

  const state = (c: Coupon) =>
    !c.active ? "Off" : c.expiresOn && c.expiresOn < today ? "Expired" : "Working";

  return (
    <div>
      {coupons.length === 0 ? (
        <p className="mt-4 text-sm text-foreground-muted">No coupons yet.</p>
      ) : (
        <ul className="mt-4 text-sm">
          {coupons.map((c) => (
            <li key={c.code} className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3">
              <span>
                <span className="font-mono">{c.code}</span>
                <span className="ml-3 text-foreground-muted">
                  {c.percent}% off · {state(c)}
                  {c.expiresOn && ` · last day ${c.expiresOn}`}
                </span>
              </span>
              <span className="flex gap-4 text-xs">
                <button
                  type="button"
                  className="underline"
                  aria-label={`Turn ${c.active ? "off" : "on"} ${c.code}`}
                  onClick={() => save("PUT", "/api/admin/coupons", { ...c, active: !c.active })}
                >
                  Turn {c.active ? "off" : "on"}
                </button>
                <button
                  type="button"
                  className="underline"
                  aria-label={`Delete ${c.code}`}
                  onClick={() => {
                    if (window.confirm(`Delete the coupon ${c.code}?`)) {
                      void save("DELETE", `/api/admin/coupons/${encodeURIComponent(c.code)}`);
                    }
                  }}
                >
                  Delete
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <h3 className="type-label text-foreground-muted">Add or change a coupon</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Code" maxLength={20} autoCapitalize="characters" {...text("code")} />
          <Field label="Percent off" inputMode="numeric" {...text("percent")} />
          <Field label="Last day (optional)" type="date" {...text("expiresOn")} />
        </div>
        <SaveBar status={status} label="Save coupon" />
      </form>
    </div>
  );
}
