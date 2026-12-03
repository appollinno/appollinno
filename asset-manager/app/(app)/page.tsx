import Link from "next/link";
import { Laptop, UserCheck, PackageCheck, Clock, Ban, Archive, RefreshCcw, FileWarning, Users } from "lucide-react";
import { dashboardStats, listActivity } from "@/lib/queries";
import { money, fmtDateTime, ActionPill, PageHeader } from "@/components/ui";

export const metadata = { title: "Painel" };

function Tile({
  href,
  label,
  value,
  icon: Icon,
  tone,
}: {
  href: string;
  label: string;
  value: number | string;
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
}) {
  return (
    <Link href={href} className="card group flex items-center gap-4 p-4 transition hover:shadow-md">
      <span className={`grid size-11 place-items-center rounded-lg ${tone}`}>
        <Icon className="size-5" />
      </span>
      <span>
        <span className="block text-2xl font-semibold tabular-nums text-ink">{value}</span>
        <span className="text-sm text-slate-500 group-hover:text-slate-700">{label}</span>
      </span>
    </Link>
  );
}

/** Single-series horizontal bars: one hue, value labelled in text ink. */
function BarList({
  rows,
  hrefFor,
  color = "#2563eb",
}: {
  rows: { key: string | number; label: string; count: number; color?: string }[];
  hrefFor?: (key: string | number) => string;
  color?: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => {
        const inner = (
          <>
            <div className="mb-1 flex justify-between text-sm">
              <span className="truncate text-slate-700">{r.label}</span>
              <span className="tabular-nums font-medium text-slate-900">{r.count}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100">
              <div
                className="h-2 rounded-full"
                style={{ width: `${(r.count / max) * 100}%`, backgroundColor: r.color ?? color }}
              />
            </div>
          </>
        );
        return (
          <li key={r.key} title={`${r.label}: ${r.count}`}>
            {hrefFor ? (
              <Link href={hrefFor(r.key)} className="block rounded hover:bg-slate-50">
                {inner}
              </Link>
            ) : (
              inner
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function Dashboard() {
  const s = dashboardStats();
  const t = s.totals;
  const recent = listActivity({ limit: 10 }).filter((a) => a.action !== "demo");
  const n = (v: number | null | undefined) => v ?? 0;

  return (
    <>
      <PageHeader
        title="Painel"
        subtitle="Visão geral do inventário de equipamento ICT"
        actions={
          <>
            <Link href="/import" className="btn-secondary">Importar Excel</Link>
            <a href="/api/export" className="btn-secondary">Exportar CSV</a>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Tile href="/hardware" label="Total de activos" value={n(t.total)} icon={Laptop} tone="bg-slate-100 text-slate-700" />
        <Tile href="/hardware?view=deployed" label="Atribuídos a pessoas" value={n(t.deployed)} icon={UserCheck} tone="bg-sky-100 text-sky-700" />
        <Tile href="/hardware?view=ready" label="Prontos a atribuir" value={n(t.ready)} icon={PackageCheck} tone="bg-emerald-100 text-emerald-700" />
        <Tile href="/hardware?view=pending" label="Pendentes / diagnóstico" value={n(t.pending)} icon={Clock} tone="bg-amber-100 text-amber-700" />
        <Tile href="/hardware?view=undeployable" label="Danificados / perdidos" value={n(t.undeployable)} icon={Ban} tone="bg-red-100 text-red-700" />
        <Tile href="/hardware?view=archived" label="Obsoletos / abatidos" value={n(t.archived)} icon={Archive} tone="bg-slate-200 text-slate-700" />
        <Tile href="/hardware?view=replacement" label="Para substituição (fim de vida)" value={n(s.replacement)} icon={RefreshCcw} tone="bg-orange-100 text-orange-700" />
        <Tile href="/hardware?view=noacn" label="Atribuídos sem ACN assinado" value={n(s.noacn)} icon={FileWarning} tone="bg-rose-100 text-rose-700" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-4">
        <div className="card p-4">
          <p className="text-sm text-slate-500">Custo de aquisição (activos em uso)</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">{money(t.cost)}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-slate-500">Valor líquido contabilístico (NBV)</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">{money(t.nbv)}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-slate-500">Perdas — custo / NBV</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-red-700">
            {money(t.loss_cost)} <span className="text-base text-slate-500">/ {money(t.loss_nbv)}</span>
          </p>
        </div>
        <Link href="/people" className="card flex items-center gap-3 p-4 hover:shadow-md">
          <Users className="size-6 text-slate-500" aria-hidden />
          <div>
            <p className="text-2xl font-semibold tabular-nums text-ink">{n(s.people)}</p>
            <p className="text-sm text-slate-500">Pessoas / custodiantes</p>
          </div>
        </Link>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card p-5">
          <h2 className="mb-4 font-semibold text-ink">Activos por estado</h2>
          <BarList
            rows={s.byStatus.filter((x) => x.count > 0).map((x) => ({ key: x.id, label: x.name, count: x.count, color: x.color }))}
            hrefFor={(k) => `/hardware?status=${k}`}
          />
        </section>
        <section className="card p-5">
          <h2 className="mb-4 font-semibold text-ink">Modelos mais comuns</h2>
          <BarList
            rows={s.byModel.map((x) => ({ key: x.id, label: x.name, count: x.count }))}
            hrefFor={(k) => `/hardware?model=${k}`}
          />
        </section>
        <section className="card p-5">
          <h2 className="mb-4 font-semibold text-ink">Idade do parque (em uso)</h2>
          <BarList rows={s.ages.map((x) => ({ key: x.bucket, label: x.bucket, count: x.count }))} color="#0f766e" />
          <h2 className="mb-3 mt-6 font-semibold text-ink">Em stock por localização</h2>
          <BarList
            rows={s.byLocation.map((x) => ({ key: x.id, label: x.name, count: x.count }))}
            hrefFor={(k) => `/hardware?location=${k}`}
            color="#64748b"
          />
        </section>
      </div>

      <section className="card mt-6">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <h2 className="font-semibold text-ink">Actividade recente</h2>
          <Link href="/activity" className="link text-sm">Ver tudo</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr><th>Data</th><th>Acção</th><th>Activo</th><th>Pessoa</th><th>Nota</th><th>Por</th></tr>
            </thead>
            <tbody>
              {recent.map((a) => (
                <tr key={a.id}>
                  <td className="whitespace-nowrap text-slate-500">{fmtDateTime(a.created_at)}</td>
                  <td><ActionPill action={a.action} /></td>
                  <td>{a.asset_id ? <Link className="link" href={`/hardware/${a.asset_id}`}>{a.asset_tag ?? a.asset_name}</Link> : "—"}</td>
                  <td>{a.person_id ? <Link className="link" href={`/people/${a.person_id}`}>{a.person}</Link> : "—"}</td>
                  <td className="max-w-xs truncate">{a.note ?? "—"}</td>
                  <td className="text-slate-500">{a.actor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
