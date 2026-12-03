import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { getPerson, listAssets, listActivity } from "@/lib/queries";
import { currentUser } from "@/lib/auth";
import { PrintButton } from "@/components/PrintButton";
import { PageHeader, StatusBadge, Field, money, fmtDate, fmtDateTime, ActionPill, Empty } from "@/components/ui";

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const p = Number.isInteger(id) ? getPerson(id) : undefined;
  if (!p) notFound();
  const assets = listAssets({ person: String(id), perPage: 500 }).rows;
  const history = listActivity({ personId: id, limit: 100 });
  const user = await currentUser();
  const total = assets.reduce((s, a) => s + (a.purchase_cost ?? 0), 0);

  return (
    <>
      <PageHeader
        title={p.name}
        subtitle={[p.department, p.email, p.active ? null : "Já não está na organização"].filter(Boolean).join(" · ") || "Custodiante"}
        actions={
          <>
            <PrintButton />
            {user?.role === "admin" && (
              <Link href={`/people/${id}/edit`} className="btn-secondary"><Pencil className="size-4" aria-hidden /> Editar</Link>
            )}
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-5">
          <h2 className="mb-2 font-semibold text-ink">Dados</h2>
          <dl>
            <Field label="Unidade">{p.department}</Field>
            <Field label="Email">{p.email}</Field>
            <Field label="Localização">{p.location}</Field>
            <Field label="Activos atribuídos">{assets.length}</Field>
            <Field label="Valor de custo">{money(total)}</Field>
            <Field label="Notas">{p.notes}</Field>
          </dl>
        </section>
        <section className="card lg:col-span-2">
          <h2 className="border-b border-slate-200 px-5 py-3 font-semibold text-ink">Equipamento em posse</h2>
          <div className="overflow-x-auto">
            <table className="table">
              <thead><tr><th>Etiqueta</th><th>Descrição</th><th>Nº série</th><th>Estado</th><th>Em serviço</th><th>ACN</th></tr></thead>
              <tbody>
                {assets.map((a) => (
                  <tr key={a.id}>
                    <td className="font-mono text-xs"><Link className="link" href={`/hardware/${a.id}`}>{a.asset_tag ?? `#${a.id}`}</Link></td>
                    <td>{a.name}</td>
                    <td className="font-mono text-xs">{a.serial}</td>
                    <td><StatusBadge name={a.status} color={a.status_color} /></td>
                    <td>{fmtDate(a.purchase_date)}</td>
                    <td>{a.acn_signed ? "✔" : <span className="text-rose-600">✘</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {assets.length === 0 && <Empty>Nenhum equipamento atribuído.</Empty>}
          </div>
        </section>
      </div>
      <section className="card mt-6">
        <h2 className="border-b border-slate-200 px-5 py-3 font-semibold text-ink">Histórico de atribuições</h2>
        <div className="overflow-x-auto">
          <table className="table">
            <thead><tr><th>Data</th><th>Acção</th><th>Activo</th><th>Nota</th><th>Por</th></tr></thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id}>
                  <td className="whitespace-nowrap text-slate-500">{fmtDateTime(h.created_at)}</td>
                  <td><ActionPill action={h.action} /></td>
                  <td>{h.asset_id ? <Link className="link" href={`/hardware/${h.asset_id}`}>{h.asset_tag ?? h.asset_name}</Link> : "—"}</td>
                  <td>{h.note ?? "—"}</td>
                  <td className="text-slate-500">{h.actor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
