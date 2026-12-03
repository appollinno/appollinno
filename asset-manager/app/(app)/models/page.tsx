import Link from "next/link";
import { listModels, listCategories } from "@/lib/queries";
import { currentUser } from "@/lib/auth";
import { createModelAction, updateModelEolAction } from "@/app/actions";
import { QuickCreateForm } from "@/components/forms";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Modelos" };

export default async function ModelsPage() {
  const rows = listModels();
  const cats = listCategories();
  const isAdmin = (await currentUser())?.role === "admin";
  return (
    <>
      <PageHeader title="Modelos" subtitle="Modelos de equipamento e ciclo de vida (EOL) usado para planear substituições" />
      {isAdmin && (
        <QuickCreateForm
          action={createModelAction}
          submitLabel="Adicionar"
          fields={[
            { name: "name", label: "Modelo", required: true },
            { name: "manufacturer", label: "Fabricante" },
            { name: "category_id", label: "Categoria", options: cats },
            { name: "eol_months", label: "EOL (meses)", type: "number", defaultValue: "48" },
          ]}
        />
      )}
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Modelo</th><th>Fabricante</th><th>Categoria</th><th className="text-right">Activos</th><th className="text-right">Atribuídos</th><th>EOL (meses)</th></tr></thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id}>
                <td><Link className="link" href={`/hardware?model=${m.id}`}>{m.name}</Link></td>
                <td>{m.manufacturer ?? "—"}</td>
                <td>{m.category ?? "—"}</td>
                <td className="text-right tabular-nums">{m.assets}</td>
                <td className="text-right tabular-nums">{m.deployed ?? 0}</td>
                <td>
                  {isAdmin ? (
                    <form action={updateModelEolAction.bind(null, m.id)} className="flex gap-1">
                      <input name="eol_months" type="number" min={1} defaultValue={m.eol_months} aria-label={`EOL ${m.name}`} className="input w-20 py-1" />
                      <button className="btn-secondary py-1">OK</button>
                    </form>
                  ) : (
                    m.eol_months
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 className="mb-3 mt-8 font-semibold text-ink">Categorias</h2>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Categoria</th><th className="text-right">Modelos</th><th className="text-right">Activos</th></tr></thead>
          <tbody>
            {cats.map((c) => (
              <tr key={c.id}>
                <td><Link className="link" href={`/hardware?category=${c.id}`}>{c.name}</Link></td>
                <td className="text-right tabular-nums">{c.models}</td>
                <td className="text-right tabular-nums">{c.assets}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
