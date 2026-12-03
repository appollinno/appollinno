import Link from "next/link";
import { listLocations } from "@/lib/queries";
import { currentUser } from "@/lib/auth";
import { createLocationAction } from "@/app/actions";
import { QuickCreateForm } from "@/components/forms";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Localizações" };

export default async function LocationsPage() {
  const rows = listLocations();
  const user = await currentUser();
  return (
    <>
      <PageHeader title="Localizações" subtitle="Escritórios, armazéns e sub-escritórios" />
      {user?.role === "admin" && (
        <QuickCreateForm
          action={createLocationAction}
          submitLabel="Adicionar"
          fields={[{ name: "name", label: "Nome", required: true }, { name: "address", label: "Endereço" }]}
        />
      )}
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Nome</th><th>Endereço</th><th className="text-right">Activos em stock</th><th className="text-right">Pessoas</th></tr></thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.id}>
                <td><Link className="link" href={`/hardware?location=${l.id}`}>{l.name}</Link></td>
                <td>{l.address ?? "—"}</td>
                <td className="text-right tabular-nums">{l.assets}</td>
                <td className="text-right tabular-nums">{l.people}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
