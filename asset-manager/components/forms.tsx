"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/actions";

type Action = (prev: FormState, fd: FormData) => Promise<FormState>;
type Opt = { id: number; name: string };

function Msg({ state }: { state: FormState }) {
  if (state?.error) return <p role="alert" className="text-sm text-red-600">{state.error}</p>;
  if (state?.ok) return <p role="status" className="text-sm text-emerald-700">{state.ok}</p>;
  return null;
}

function Input({
  name, label, defaultValue, type = "text", required, placeholder, step,
}: {
  name: string; label: string; defaultValue?: string | number | null; type?: string;
  required?: boolean; placeholder?: string; step?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="label">{label}{required && " *"}</label>
      <input
        id={name} name={name} type={type} required={required} placeholder={placeholder} step={step}
        defaultValue={defaultValue ?? ""} className="input"
      />
    </div>
  );
}

function Select({
  name, label, options, defaultValue, required, empty = "—",
}: {
  name: string; label: string; options: Opt[]; defaultValue?: number | null; required?: boolean; empty?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="label">{label}{required && " *"}</label>
      <select id={name} name={name} required={required} defaultValue={defaultValue ?? ""} className="input">
        <option value="">{empty}</option>
        {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
    </div>
  );
}

export type AssetDefaults = {
  asset_tag?: string | null; erp_number?: string | null; serial?: string | null; name?: string;
  model_id?: number | null; status_id?: number; location_id?: number | null; purchase_date?: string | null;
  purchase_cost?: number | null; book_value?: number | null; business_unit?: string | null; fund?: string | null;
  cost_center?: string | null; project?: string | null; acn_signed?: number; notes?: string | null;
};

export function AssetForm({
  action, defaults = {}, options, submitLabel,
}: {
  action: Action;
  defaults?: AssetDefaults;
  options: { statuses: Opt[]; models: Opt[]; locations: Opt[] };
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="card space-y-6 p-6">
      <fieldset className="grid gap-4 md:grid-cols-3">
        <legend className="mb-3 text-sm font-semibold text-ink">Identificação</legend>
        <Input name="asset_tag" label="Etiqueta (tag)" defaultValue={defaults.asset_tag} placeholder="Gerada se vazia" />
        <Input name="serial" label="Nº de série" defaultValue={defaults.serial} />
        <Input name="erp_number" label="Nº activo ERP" defaultValue={defaults.erp_number} />
        <div className="md:col-span-2">
          <Input name="name" label="Descrição" required defaultValue={defaults.name} placeholder="ex. Dell Latitude 5430" />
        </div>
        <Select name="model_id" label="Modelo" options={options.models} defaultValue={defaults.model_id} />
      </fieldset>
      <fieldset className="grid gap-4 md:grid-cols-3">
        <legend className="mb-3 text-sm font-semibold text-ink">Estado e localização</legend>
        <Select name="status_id" label="Estado" required options={options.statuses} defaultValue={defaults.status_id} />
        <Select name="location_id" label="Localização" options={options.locations} defaultValue={defaults.location_id} />
        <label className="mt-6 flex items-center gap-2 text-sm">
          <input type="checkbox" name="acn_signed" defaultChecked={!!defaults.acn_signed} className="size-4" />
          ACN (nota de custódia) assinado
        </label>
      </fieldset>
      <fieldset className="grid gap-4 md:grid-cols-4">
        <legend className="mb-3 text-sm font-semibold text-ink">Financeiro</legend>
        <Input name="purchase_date" type="date" label="Data em serviço" defaultValue={defaults.purchase_date} />
        <Input name="purchase_cost" type="number" step="0.01" label="Custo (USD)" defaultValue={defaults.purchase_cost} />
        <Input name="book_value" type="number" step="0.01" label="NBV (USD)" defaultValue={defaults.book_value} />
        <Input name="business_unit" label="Business unit" defaultValue={defaults.business_unit} />
        <Input name="fund" label="Fundo" defaultValue={defaults.fund} />
        <Input name="cost_center" label="Centro de custo" defaultValue={defaults.cost_center} />
        <Input name="project" label="Projecto" defaultValue={defaults.project} />
      </fieldset>
      <div>
        <label htmlFor="notes" className="label">Notas</label>
        <textarea id="notes" name="notes" rows={3} defaultValue={defaults.notes ?? ""} className="input" />
      </div>
      <div className="flex items-center gap-4">
        <button disabled={pending} className="btn-primary">{pending ? "A guardar…" : submitLabel}</button>
        <Msg state={state} />
      </div>
    </form>
  );
}

export function CheckoutForm({ action, people }: { action: Action; people: Opt[] }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="space-y-3">
      <Select name="person_id" label="Atribuir a" required options={people} empty="Escolha a pessoa…" />
      <Input name="note" label="Nota" placeholder="ex. Substitui portátil antigo" />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="acn_signed" className="size-4" /> ACN assinado
      </label>
      <button disabled={pending} className="btn-success w-full justify-center">Check-out</button>
      <Msg state={state} />
    </form>
  );
}

export function CheckinForm({ action, statuses, locations }: { action: Action; statuses: Opt[]; locations: Opt[] }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const ict = locations.find((l) => l.name === "ICT Office")?.id;
  return (
    <form action={formAction} className="space-y-3">
      <Select name="location_id" label="Devolvido para" options={locations} defaultValue={ict} />
      <Select name="status_id" label="Novo estado (opcional)" options={statuses} empty="Manter estado" />
      <Input name="note" label="Nota" placeholder="ex. Fim de contrato" />
      <button disabled={pending} className="btn w-full justify-center bg-amber-500 text-white hover:bg-amber-600">Check-in</button>
      <Msg state={state} />
    </form>
  );
}

export function AuditForm({ action }: { action: Action }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="space-y-3">
      <Input name="note" label="Nota da verificação" placeholder="ex. Visto fisicamente, bom estado" />
      <button disabled={pending} className="btn-secondary w-full justify-center">Registar verificação</button>
      <Msg state={state} />
    </form>
  );
}

export function PersonForm({
  action, defaults = {}, locations, submitLabel, isEdit,
}: {
  action: Action;
  defaults?: { name?: string; email?: string | null; department?: string | null; location_id?: number | null; notes?: string | null; active?: number };
  locations: Opt[];
  submitLabel: string;
  isEdit?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="card grid gap-4 p-6 md:grid-cols-2">
      <Input name="name" label="Nome" required defaultValue={defaults.name} />
      <Input name="email" type="email" label="Email" defaultValue={defaults.email} />
      <Input name="department" label="Unidade / departamento" defaultValue={defaults.department} />
      <Select name="location_id" label="Localização" options={locations} defaultValue={defaults.location_id} />
      <div className="md:col-span-2">
        <label htmlFor="notes" className="label">Notas</label>
        <textarea id="notes" name="notes" rows={2} defaultValue={defaults.notes ?? ""} className="input" />
      </div>
      {isEdit && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="active" defaultChecked={defaults.active !== 0} className="size-4" /> Activo (ainda na organização)
        </label>
      )}
      <div className="flex items-center gap-4 md:col-span-2">
        <button disabled={pending} className="btn-primary">{pending ? "A guardar…" : submitLabel}</button>
        <Msg state={state} />
      </div>
    </form>
  );
}

/** Small "create" form used on reference-data pages. */
export function QuickCreateForm({
  action, fields, submitLabel,
}: {
  action: Action;
  fields: { name: string; label: string; type?: string; required?: boolean; options?: Opt[] | string[]; defaultValue?: string }[];
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="card no-print mb-4 flex flex-wrap items-end gap-3 p-4">
      {fields.map((f) =>
        f.options ? (
          <div key={f.name} className="min-w-40">
            <label htmlFor={f.name} className="label">{f.label}</label>
            <select id={f.name} name={f.name} required={f.required} defaultValue={f.defaultValue ?? ""} className="input">
              {!f.required && <option value="">—</option>}
              {f.options.map((o) =>
                typeof o === "string" ? <option key={o} value={o}>{o}</option> : <option key={o.id} value={o.id}>{o.name}</option>,
              )}
            </select>
          </div>
        ) : (
          <div key={f.name} className={f.type === "color" ? "w-20" : "min-w-48 flex-1"}>
            <label htmlFor={f.name} className="label">{f.label}</label>
            <input id={f.name} name={f.name} type={f.type ?? "text"} required={f.required} defaultValue={f.defaultValue} className={f.type === "color" ? "h-10 w-full rounded-lg border border-slate-300" : "input"} />
          </div>
        ),
      )}
      <button disabled={pending} className="btn-primary">{submitLabel}</button>
      <Msg state={state} />
    </form>
  );
}
