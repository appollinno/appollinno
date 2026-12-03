import Link from "next/link";
import { listActivity, countActivity } from "@/lib/queries";
import { PageHeader, ActionPill, fmtDateTime, Pagination } from "@/components/ui";

export const metadata = { title: "Histórico" };
const PER = 50;

export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Number((await searchParams).page ?? 1) || 1);
  const total = countActivity();
  const rows = listActivity({ limit: PER, offset: (page - 1) * PER });
  return (
    <>
      <PageHeader title="Histórico" subtitle="Registo de auditoria: check-outs, check-ins, verificações, edições e importações" />
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead><tr><th>Data</th><th>Acção</th><th>Activo</th><th>Pessoa</th><th>Nota</th><th>Por</th></tr></thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id}>
                  <td className="whitespace-nowrap text-slate-500">{fmtDateTime(a.created_at)}</td>
                  <td><ActionPill action={a.action} /></td>
                  <td>{a.asset_id ? <Link className="link" href={`/hardware/${a.asset_id}`}>{a.asset_tag ?? a.asset_name}</Link> : "—"}</td>
                  <td>{a.person_id ? <Link className="link" href={`/people/${a.person_id}`}>{a.person}</Link> : "—"}</td>
                  <td>{a.note ?? "—"}</td>
                  <td className="text-slate-500">{a.actor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} pages={Math.max(1, Math.ceil(total / PER))} total={total} href={(p) => `?page=${p}`} />
      </div>
    </>
  );
}
