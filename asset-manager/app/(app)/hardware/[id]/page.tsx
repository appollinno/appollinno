import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { getAsset, listActivity, selectOptions } from "@/lib/queries";
import { currentUser } from "@/lib/auth";
import { checkoutAction, checkinAction, auditAction, deleteAssetAction } from "@/app/actions";
import { CheckoutForm, CheckinForm, AuditForm } from "@/components/forms";
import { PrintButton } from "@/components/PrintButton";
import { ConfirmDelete } from "@/components/ConfirmDelete";
import { PageHeader, StatusBadge, Field, money, fmtDate, fmtDateTime, ActionPill, statusTypeLabel } from "@/components/ui";

export default async function AssetPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const a = Number.isInteger(id) ? getAsset(id) : undefined;
  if (!a) notFound();
  const history = listActivity({ assetId: id, limit: 200 });
  const user = await currentUser();
  const isAdmin = user?.role === "admin";
  const opts = selectOptions();
  const eolReached = a.age_years != null && a.age_years * 12 >= (a.eol_months ?? 48) && a.status_type !== "archived";

  return (
    <>
      <PageHeader
        title={`${a.asset_tag ?? "#" + a.id} — ${a.name}`}
        subtitle={
          <span className="inline-flex flex-wrap items-center gap-2">
            <StatusBadge name={a.status} color={a.status_color} deployedTo={a.status_type === "deployable" ? a.person : null} />
            <span>{statusTypeLabel(a.status_type)} · {a.status}</span>
            {eolReached && <span className="rounded bg-orange-100 px-1.5 py-0.5 text-xs text-orange-700">Fim de vida atingido</span>}
          </span>
        }
        actions={
          <>
            <PrintButton />
            {isAdmin && (
              <>
                <Link href={`/hardware/${a.id}/edit`} className="btn-secondary">
                  <Pencil className="size-4" aria-hidden /> Editar
                </Link>
                <ConfirmDelete action={deleteAssetAction.bind(null, a.id)} label={`o activo ${a.asset_tag ?? a.id}`} />
              </>
            )}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <h2 className="mb-2 font-semibold text-ink">Detalhes</h2>
          <dl>
            <Field label="Etiqueta">{a.asset_tag}</Field>
            <Field label="Nº de série">{a.serial}</Field>
            <Field label="Nº activo ERP">{a.erp_number}</Field>
            <Field label="Modelo">{a.model ? `${a.model}${a.manufacturer ? ` (${a.manufacturer})` : ""}` : null}</Field>
            <Field label="Categoria">{a.category}</Field>
            <Field label="Atribuído a">
              {a.person_id ? <Link className="link" href={`/people/${a.person_id}`}>{a.person}</Link> : null}
            </Field>
            <Field label="Localização">{a.location}</Field>
            <Field label="ACN assinado">{a.person_id ? (a.acn_signed ? "Sim" : "Não") : "—"}</Field>
            <Field label="Data em serviço">{fmtDate(a.purchase_date)}{a.age_years != null ? ` · ${a.age_years} anos` : ""}</Field>
            <Field label="Custo / NBV">{money(a.purchase_cost, true)} / {money(a.book_value, true)}</Field>
            <Field label="Business unit · Fundo">{[a.business_unit, a.fund].filter(Boolean).join(" · ") || "—"}</Field>
            <Field label="Centro de custo · Projecto">{[a.cost_center, a.project].filter(Boolean).join(" · ") || "—"}</Field>
            <Field label="Última verificação">{a.last_audit_at ? `${fmtDate(a.last_audit_at)}${a.last_audit_by ? ` por ${a.last_audit_by}` : ""}` : "—"}</Field>
            <Field label="Nota original (Excel)">{a.custodian_raw}</Field>
            <Field label="Notas">{a.notes}</Field>
          </dl>
        </section>

        {isAdmin && (
          <aside className="no-print space-y-6">
            <section className="card p-5">
              {a.person_id ? (
                <>
                  <h2 className="mb-3 font-semibold text-ink">Check-in (devolução)</h2>
                  <CheckinForm action={checkinAction.bind(null, a.id)} statuses={opts.statuses} locations={opts.locations} />
                </>
              ) : a.status_type === "deployable" ? (
                <>
                  <h2 className="mb-3 font-semibold text-ink">Check-out (atribuir)</h2>
                  <CheckoutForm action={checkoutAction.bind(null, a.id)} people={opts.people} />
                </>
              ) : (
                <p className="text-sm text-slate-500">
                  Este activo está em estado <strong>{a.status}</strong> e não pode ser atribuído. Altere o estado em
                  “Editar” quando voltar a estar operacional.
                </p>
              )}
            </section>
            <section className="card p-5">
              <h2 className="mb-3 font-semibold text-ink">Verificação física</h2>
              <AuditForm action={auditAction.bind(null, a.id)} />
            </section>
          </aside>
        )}
      </div>

      <section className="card mt-6">
        <h2 className="border-b border-slate-200 px-5 py-3 font-semibold text-ink">Histórico</h2>
        <div className="overflow-x-auto">
          <table className="table">
            <thead><tr><th>Data</th><th>Acção</th><th>Pessoa</th><th>Nota</th><th>Por</th></tr></thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id}>
                  <td className="whitespace-nowrap text-slate-500">{fmtDateTime(h.created_at)}</td>
                  <td><ActionPill action={h.action} /></td>
                  <td>{h.person_id ? <Link className="link" href={`/people/${h.person_id}`}>{h.person}</Link> : "—"}</td>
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
