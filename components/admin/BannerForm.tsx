"use client";

import { useState } from "react";
import { SaveBar } from "@/components/admin/SaveBar";
import { useAdminSave } from "@/components/admin/use-admin-save";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import type { Banner } from "@/lib/types";

export function BannerForm({ banner }: { banner: Banner }) {
  const { save, status, errors, edited } = useAdminSave();
  const [form, setForm] = useState(banner);

  const change = (next: Partial<Banner>) => {
    setForm((f) => ({ ...f, ...next }));
    edited();
  };

  return (
    <form
      noValidate
      className="mt-4 space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        void save("PUT", "/api/admin/banner", form);
      }}
    >
      <Checkbox
        label="Show the banner"
        hint="A thin line above the menu on every page."
        checked={form.active}
        onChange={(active) => change({ active })}
      />
      <Field
        label="Message"
        maxLength={120}
        value={form.text}
        error={errors.text}
        onChange={(e) => change({ text: e.target.value })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Link text (optional)"
          maxLength={30}
          value={form.linkLabel}
          error={errors.linkLabel}
          onChange={(e) => change({ linkLabel: e.target.value })}
        />
        <Field
          label="Link to a page"
          placeholder="/shop"
          maxLength={200}
          value={form.linkHref}
          error={errors.linkHref}
          onChange={(e) => change({ linkHref: e.target.value })}
        />
      </div>
      <SaveBar status={status} label="Save banner" />
    </form>
  );
}
