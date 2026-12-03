import Link from "next/link";
import { Download, Plus } from "lucide-react";
import { listAssets, selectOptions, VIEWS, type AssetFilters, type ViewKey } from "@/lib/queries";
import { currentUser } from "@/lib/auth";
import { PageHeader, StatusBadge, Pagination, Empty, money, fmtDate } from "@/components/ui";

export const metadata = { title: "Activos" };

type SP = Record<string, string | string[] | undefined>;

const COLS: { key: string; label: string; right?: boolean }[] = [
  { key: "tag", label: "Etiqueta" },
  { key: "name", label: "Modelo / descrição" },
  { key: "serial", label: "Nº série" },
  { key: "status", label: "Estado" },
  { key: "person", label: "Atribuído a / local" },
  { key: "date", label: "Em serviço" },
  { key: "cost", label: "Custo", right: true },
  { key: "nbv", label: "NBV", right: true },
];

export default async function HardwarePage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const filters: AssetFilters = {
    q: one("q"),
    view: one("view"),
    status: one("status"),
    model: one("model"),
    location: one("location"),
    person: one("person"),
    category: one("category"),
    sort: one("sort"),
    dir: one("dir"),
    page: Number(one("page") ?? 1) || 1,
    perPage: Number(one("perPage") ?? 25) || 25,
  };
  const data = listAssets(filters);
  const opts = selectOptions();
  const user = await currentUser();

  const qs = (over: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...filters, ...over })) {
      if (v !== undefined && v !== "" && v !== null) p.set(k, String(v));
    }
    return `?${p.toString()}`;
  };
  const viewLabel = filters.view && filters.view in VIEWS ? VIEWS[filters.view as ViewKey].label : null;

  return (
    <>
      <PageHeader
        title={viewLabel ? `Activos — ${viewLabel}` : "Activos"}
        subtitle={`${data.total} activo${data.total === 1 ? "" : "s"} encontrados`}
        actions={
          <>
            <a href={`/api/export${qs({ page: undefined, perPage: undefined })}`} className="btn-secondary">
              <Download className="size-4" aria-hidden /> CSV
            </a>
            {user?.role === "admin" && (
              <Link href="/hardware/new" className="btn-primary">
                <Plus className="size-4" aria-hidden /> Novo activo
              </Link>
            )}
          </>
        }
      />

      <form className="card no-print mb-4 grid gap-3 p-4 md:grid-cols-3 xl:grid-cols-7" method="get">
        <input name="q" defaultValue={filters.q} placeholder="Pesquisar…" aria-label="Pesquisar" className="input xl:col-span-2" />
        <select name="view" defaultValue={filters.view ?? ""} aria-label="Vista" className="input">
          <option value="">Todas as vistas</option>
          {Object.entries(VIEWS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <select name="status" defaultValue={filters.status ?? ""} aria-label="Estado" className="input">
          <option value="">Todos os estados</option>
          {opts.statuses.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select name="model" defaultValue={filters.model ?? ""} aria-label="Modelo" className="input">
          <option value="">Todos os modelos</option>
          {opts.models.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select name="location" defaultValue={filters.location ?? ""} aria-label="Localização" className="input">
          <option value="">Todas as localizações</option>
          {opts.locations.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <div className="flex gap-2">
          <button className="btn-primary flex-1 justify-center">Filtrar</button>
          <Link href="/hardware" className="btn-secondary">Limpar</Link>
        </div>
      </form>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                {COLS.map((c) => {
                  const activeSort = filters.sort === c.key;
                  const nextDir = activeSort && filters.dir === "asc" ? "desc" : "asc";
                  return (
                    <th key={c.key} className={c.right ? "text-right" : ""}>
                      <Link href={qs({ sort: c.key, dir: nextDir, page: 1 })} className="hover:text-slate-800">
                        {c.label}
                        {activeSort ? (filters.dir === "asc" ? " ▲" : " ▼") : ""}
                      </Link>
                    </th>
                  );
                })}
                <th>ACN</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((a) => (
                <tr key={a.id}>
                  <td className="whitespace-nowrap font-mono text-xs">
                    <Link href={`/hardware/${a.id}`} className="link">{a.asset_tag ?? `#${a.id}`}</Link>
                  </td>
                  <td>
                    <Link href={`/hardware/${a.id}`} className="font-medium text-slate-800 hover:underline">{a.name}</Link>
                    {a.manufacturer && <div className="text-xs text-slate-500">{a.manufacturer} · {a.category}</div>}
                  </td>
                  <td className="font-mono text-xs">{a.serial ?? "—"}</td>
                  <td>
                    <StatusBadge
                      name={a.status}
                      color={a.status_color}
                      deployedTo={a.status_type === "deployable" ? a.person : null}
                    />
                  </td>
                  <td>
                    {a.person_id ? (
                      <Link href={`/people/${a.person_id}`} className="link">{a.person}</Link>
                    ) : (
                      <span className="text-slate-500">{a.location ?? "—"}</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap">
                    {fmtDate(a.purchase_date)}
                    {a.age_years != null && <div className="text-xs text-slate-400">{a.age_years} anos</div>}
                  </td>
                  <td className="text-right tabular-nums">{money(a.purchase_cost)}</td>
                  <td className="text-right tabular-nums">{money(a.book_value)}</td>
                  <td>{a.person_id ? (a.acn_signed ? "✔" : <span className="text-rose-600">✘</span>) : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.rows.length === 0 && <Empty>Nenhum activo corresponde aos filtros.</Empty>}
        </div>
        <Pagination page={data.page} pages={data.pages} total={data.total} href={(p) => qs({ page: p })} />
      </div>
    </>
  );
}
