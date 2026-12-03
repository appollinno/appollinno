import Link from "next/link";
import { listStatusLabels } from "@/lib/queries";
import { currentUser } from "@/lib/auth";
import { createStatusAction } from "@/app/actions";
import { QuickCreateForm } from "@/components/forms";
import { PageHeader, StatusBadge, statusTypeLabel } from "@/components/ui";

export const metadata = { title: "Estados" };

export default async function StatusLabelsPage() {
  const rows = listStatusLabels();
  const user = await currentUser();
  return (
    <>
      <PageHeader
        title="Estados"
        subtitle="Cada estado pertence a um tipo: atribuível, pendente, não utilizável ou arquivado. Só activos 'atribuíveis' podem ser entregues a pessoas."
      />
      {user?.role === "admin" && (
        <QuickCreateForm
          action={createStatusAction}
          submitLabel="Adicionar"
          fields={[
            { name: "name", label: "Nome", required: true },
            { name: "type", label: "Tipo", required: true, options: ["deployable", "pending", "undeployable", "archived"] },
            { name: "color", label: "Cor", type: "color", defaultValue: "#64748b" },
          ]}
        />
      )}
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Estado</th><th>Tipo</th><th className="text-right">Activos</th></tr></thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id}>
                <td><Link href={`/hardware?status=${s.id}`}><StatusBadge name={s.name} color={s.color} /></Link></td>
                <td>{statusTypeLabel(s.type)}</td>
                <td className="text-right tabular-nums">{s.assets}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
