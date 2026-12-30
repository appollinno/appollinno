"use client";

import { useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { PhotoPicker, type Photo } from "@/components/admin/PhotoPicker";
import { SaveBar } from "@/components/admin/SaveBar";
import { useAdminSave } from "@/components/admin/use-admin-save";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { CATEGORIES, PROCESSES, ROASTS } from "@/lib/catalog-options";
import type { Product } from "@/lib/types";

interface SizeRow {
  key: string;
  weight: string;
  price: string;
  stock: string;
  /** Already on sale: its weight is fixed and stock lives on the Inventory page. */
  sku?: string;
}

const blankSize = (): SizeRow => ({ key: crypto.randomUUID(), weight: "", price: "", stock: "0" });

const toRows = (p: Product): SizeRow[] =>
  p.variants.map((v) => ({
    key: v.sku,
    sku: v.sku,
    weight: String(v.weightGrams),
    price: (v.priceCents / 100).toFixed(2),
    stock: "",
  }));

function toForm(p?: Product) {
  return {
    name: p?.name ?? "",
    category: p?.category ?? CATEGORIES[0],
    tagline: p?.tagline ?? "",
    description: p?.description ?? "",
    country: p?.origin.country ?? "",
    region: p?.origin.region ?? "",
    farmOrCooperative: p?.origin.farmOrCooperative ?? "",
    altitudeMin: String(p?.origin.altitudeMeters[0] ?? ""),
    altitudeMax: String(p?.origin.altitudeMeters[1] ?? ""),
    roastLevel: p?.roastLevel ?? ROASTS[0],
    process: p?.process ?? PROCESSES[0],
    tastingNotes: p?.tastingNotes.join(", ") ?? "",
    bestSeller: !!p?.bestSeller,
    featured: !!p?.featured,
    new: !!p?.new,
    hidden: !!p?.hidden,
  };
}

/** "16.50" to 1650, without rounding surprises. NaN if it isn't a price. */
function toCents(price: string) {
  const match = /^\s*\$?(\d+)(?:\.(\d{1,2}))?\s*$/.exec(price);
  return match ? Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0")) : NaN;
}

const wholeOrNaN = (value: string) => (/^\s*\d+\s*$/.test(value) ? Number(value) : NaN);

export function ProductForm({ product, library }: { product?: Product; library: Photo[] }) {
  const { save, status, errors, edited } = useAdminSave();
  const [form, setForm] = useState(() => toForm(product));
  const [photos, setPhotos] = useState<Photo[]>(product?.images ?? []);
  const [sizes, setSizes] = useState<SizeRow[]>(() =>
    product ? toRows(product) : [{ ...blankSize(), key: "first", weight: "250" }]
  );
  const [brewing, setBrewing] = useState(product?.brewingRecommendations ?? []);

  type Text = { [K in keyof typeof form]: (typeof form)[K] extends boolean ? never : K }[keyof typeof form];
  type Flag = Exclude<keyof typeof form, Text>;

  const text = (field: Text) => ({
    value: form[field],
    error: errors[field],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
      edited();
    },
  });
  const flag = (field: Flag) => ({
    checked: form[field],
    onChange: (checked: boolean) => {
      setForm((f) => ({ ...f, [field]: checked }));
      edited();
    },
  });

  function changeSizes(next: SizeRow[]) {
    setSizes(next);
    edited();
  }
  const setSize = (key: string, change: Partial<SizeRow>) =>
    changeSizes(sizes.map((s) => (s.key === key ? { ...s, ...change } : s)));

  function changeBrewing(next: typeof brewing) {
    setBrewing(next);
    edited();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body = {
      ...form,
      altitudeMin: wholeOrNaN(form.altitudeMin),
      altitudeMax: wholeOrNaN(form.altitudeMax),
      tastingNotes: form.tastingNotes.split(","),
      images: photos,
      brewingRecommendations: brewing,
      variants: sizes.map((s) => ({
        weightGrams: wholeOrNaN(s.weight),
        priceCents: toCents(s.price),
        stock: s.sku ? undefined : wholeOrNaN(s.stock),
      })),
    };
    const saved = await save<Product>(
      product ? "PUT" : "POST",
      product ? `/api/admin/products/${product.id}` : "/api/admin/products",
      body
    );
    // Sizes that were new now have a SKU, and their stock moves to Inventory.
    if (saved && product) setSizes(toRows(saved));
    // A full load, so "New product" is blank next time.
    if (saved && !product) {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(`/admin/products/${saved.id}`);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8 max-w-4xl space-y-8">
      <Card className="space-y-4">
        <h2 className="font-display text-lg">About the coffee</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" maxLength={80} {...text("name")} />
          <Field label="Category" as="select" options={CATEGORIES} {...text("category")} />
        </div>
        <Field label="Short line" hint="Shown under the name in the shop." maxLength={120} {...text("tagline")} />
        <Field label="Description" as="textarea" rows={4} maxLength={1500} {...text("description")} />
        <Field label="Tasting notes" hint="Separate them with commas." {...text("tastingNotes")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Roast" as="select" options={ROASTS} {...text("roastLevel")} />
          <Field label="Process" as="select" options={PROCESSES} {...text("process")} />
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="font-display text-lg">Photos</h2>
        <PhotoPicker
          library={library}
          photos={photos}
          max={8}
          error={errors.images}
          onChange={(next) => {
            setPhotos(next);
            edited();
          }}
        />
      </Card>

      <Card className="space-y-4">
        <h2 className="font-display text-lg">Sizes and prices</h2>
        <ul className="space-y-3">
          {sizes.map((size, i) => (
            <li key={size.key} className="grid grid-cols-[1fr_1fr_auto] items-end gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
              <Field
                label="Weight (g)"
                inputMode="numeric"
                disabled={!!size.sku}
                value={size.weight}
                onChange={(e) => setSize(size.key, { weight: e.target.value })}
              />
              <Field
                label="Price (USD)"
                inputMode="decimal"
                value={size.price}
                onChange={(e) => setSize(size.key, { price: e.target.value })}
              />
              <div className="order-last col-span-3 sm:order-none sm:col-span-1">
              {size.sku ? (
                <p className="text-xs text-foreground-muted sm:pb-2">
                  Stock is on the{" "}
                  <Link href="/admin/inventory" className="underline">
                    Inventory
                  </Link>{" "}
                  page
                </p>
              ) : (
                <Field
                  label="Starting stock"
                  inputMode="numeric"
                  value={size.stock}
                  onChange={(e) => setSize(size.key, { stock: e.target.value })}
                />
              )}
              </div>
              <button
                type="button"
                aria-label={`Remove size ${i + 1}`}
                disabled={sizes.length === 1}
                onClick={() => changeSizes(sizes.filter((s) => s.key !== size.key))}
                className="flex h-10 w-10 items-center justify-center border border-control disabled:opacity-40"
              >
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
        {errors.variants && (
          <p role="alert" className="text-xs text-danger">
            {errors.variants}
          </p>
        )}
        <Button type="button" variant="secondary" onClick={() => changeSizes([...sizes, blankSize()])}>
          Add a size
        </Button>
      </Card>

      <Card className="space-y-4">
        <h2 className="font-display text-lg">Origin</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Country" maxLength={60} {...text("country")} />
          <Field label="Region" maxLength={80} {...text("region")} />
        </div>
        <Field label="Farm or cooperative" maxLength={100} {...text("farmOrCooperative")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Lowest altitude (m)" inputMode="numeric" {...text("altitudeMin")} />
          <Field label="Highest altitude (m)" inputMode="numeric" {...text("altitudeMax")} />
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="font-display text-lg">Brewing suggestions</h2>
        <ul className="space-y-3">
          {brewing.map((row, i) => (
            <li key={i} className="grid grid-cols-[1fr_1fr_auto] items-end gap-3 sm:grid-cols-[1.4fr_1fr_1fr_auto]">
              {(["method", "ratio", "time"] as const).map((field) => (
                <div key={field} className={field === "method" ? "col-span-3 sm:col-span-1" : ""}>
                <Field
                  label={{ method: "Method", ratio: "Ratio", time: "Time" }[field]}
                  placeholder={{ method: "Chemex", ratio: "1:16", time: "4:00" }[field]}
                  value={row[field]}
                  onChange={(e) =>
                    changeBrewing(brewing.map((b, j) => (j === i ? { ...b, [field]: e.target.value } : b)))
                  }
                />
                </div>
              ))}
              <button
                type="button"
                aria-label={`Remove brewing suggestion ${i + 1}`}
                onClick={() => changeBrewing(brewing.filter((_, j) => j !== i))}
                className="flex h-10 w-10 items-center justify-center border border-control"
              >
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
        {errors.brewingRecommendations && (
          <p role="alert" className="text-xs text-danger">
            {errors.brewingRecommendations}
          </p>
        )}
        <Button
          type="button"
          variant="secondary"
          onClick={() => changeBrewing([...brewing, { method: "", ratio: "", time: "" }])}
        >
          Add a suggestion
        </Button>
      </Card>

      <Card className="space-y-4">
        <h2 className="font-display text-lg">Where it appears</h2>
        <Checkbox label="Featured" hint="In “This Season's Lots” on the homepage." {...flag("featured")} />
        <Checkbox label="Best seller" hint="In “Best Sellers” on the homepage, with a label." {...flag("bestSeller")} />
        <Checkbox label="New" hint="Adds a “New” label." {...flag("new")} />
        <Checkbox label="Hide from the shop" hint="Keeps it here, but nobody can see or buy it." {...flag("hidden")} />
      </Card>

      <SaveBar status={status} label={product ? "Save changes" : "Create product"}>
        {product && !product.hidden && (
          <Link href={`/shop/${product.slug}`} className="text-sm underline">
            View in shop
          </Link>
        )}
      </SaveBar>
    </form>
  );
}
