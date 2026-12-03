import Link from "next/link";
import type { StatusType } from "@/lib/schema";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usd2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const money = (n: number | null | undefined, cents = false) =>
  n == null ? "—" : (cents ? usd2 : usd).format(n);

export function fmtDate(s: string | null | undefined) {
  if (!s) return "—";
  if (!/^\d{4}-\d{2}-\d{2}/.test(s)) return s; // free-text verification dates from the sheet
  const d = new Date(s.length === 10 ? `${s}T00:00:00Z` : s.replace(" ", "T") + "Z");
  return Number.isNaN(d.getTime())
    ? s
    : d.toLocaleDateString("pt-PT", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

export function fmtDateTime(s: string) {
  const d = new Date(s.replace(" ", "T") + "Z");
  return Number.isNaN(d.getTime())
    ? s
    : d.toLocaleString("pt-PT", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

const TYPE_LABEL: Record<StatusType, string> = {
  deployable: "Atribuível",
  pending: "Pendente",
  undeployable: "Não utilizável",
  archived: "Arquivado",
};
export const statusTypeLabel = (t: StatusType) => TYPE_LABEL[t];

export function StatusBadge({
  name,
  color,
  deployedTo,
}: {
  name: string;
  color: string;
  deployedTo?: string | null;
}) {
  if (deployedTo) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-700 ring-1 ring-sky-200">
        <span className="size-1.5 rounded-full bg-sky-500" />
        Atribuído
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1"
      style={{ color, backgroundColor: `${color}14`, borderColor: color, boxShadow: `inset 0 0 0 1px ${color}40` }}
    >
      <span className="size-1.5 rounded-full" style={{ backgroundColor: color }} />
      {name}
    </span>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="no-print flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="p-10 text-center text-sm text-slate-500">{children}</div>;
}

export function Pagination({
  page,
  pages,
  total,
  href,
}: {
  page: number;
  pages: number;
  total: number;
  href: (p: number) => string;
}) {
  return (
    <div className="no-print flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-600">
      <span>
        {total} registo{total === 1 ? "" : "s"} · página {page} de {pages}
      </span>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link className="btn-secondary" href={href(page - 1)}>
            ← Anterior
          </Link>
        ) : null}
        {page < pages ? (
          <Link className="btn-secondary" href={href(page + 1)}>
            Seguinte →
          </Link>
        ) : null}
      </div>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-3 gap-3 border-b border-slate-100 py-2.5 text-sm last:border-0">
      <dt className="text-slate-500">{label}</dt>
      <dd className="col-span-2 break-words text-slate-800">{children ?? "—"}</dd>
    </div>
  );
}

const ACTION_STYLE: Record<string, string> = {
  checkout: "bg-sky-100 text-sky-700",
  checkin: "bg-amber-100 text-amber-700",
  audit: "bg-emerald-100 text-emerald-700",
  create: "bg-violet-100 text-violet-700",
  import: "bg-violet-100 text-violet-700",
  update: "bg-slate-200 text-slate-700",
};
const ACTION_LABEL: Record<string, string> = {
  checkout: "Check-out",
  checkin: "Check-in",
  audit: "Verificação",
  create: "Criado",
  import: "Importado",
  update: "Actualizado",
  demo: "Sistema",
};
export function ActionPill({ action }: { action: string }) {
  return (
    <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${ACTION_STYLE[action] ?? "bg-slate-100 text-slate-600"}`}>
      {ACTION_LABEL[action] ?? action}
    </span>
  );
}
