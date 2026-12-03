import Link from "next/link";
import { Plus } from "lucide-react";
import { listPeople } from "@/lib/queries";
import { currentUser } from "@/lib/auth";
import { PageHeader, Empty } from "@/components/ui";

export const metadata = { title: "Pessoas" };

export default async function PeoplePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const people = listPeople(q);
  const user = await currentUser();
  return (
    <>
      <PageHeader
        title="Pessoas"
        subtitle="Custodiantes de equipamento (criados automaticamente na importação)"
        actions={user?.role === "admin" && (
          <Link href="/people/new" className="btn-primary"><Plus className="size-4" aria-hidden /> Nova pessoa</Link>
        )}
      />
      <form className="no-print mb-4 flex max-w-md gap-2">
        <input name="q" defaultValue={q} placeholder="Pesquisar nome, email, unidade…" aria-label="Pesquisar pessoas" className="input" />
        <button className="btn-secondary">Pesquisar</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Nome</th><th>Unidade</th><th>Email</th><th>Localização</th><th className="text-right">Activos</th><th className="text-right">Sem ACN</th><th>Estado</th></tr></thead>
          <tbody>
            {people.map((p) => (
              <tr key={p.id}>
                <td><Link className="link" href={`/people/${p.id}`}>{p.name}</Link></td>
                <td>{p.department ?? "—"}</td>
                <td>{p.email ?? "—"}</td>
                <td>{p.location ?? "—"}</td>
                <td className="text-right tabular-nums">{p.assets}</td>
                <td className="text-right tabular-nums">{p.without_acn ? <span className="text-rose-600">{p.without_acn}</span> : 0}</td>
                <td>{p.active ? "Activo" : <span className="text-slate-400">Saiu</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {people.length === 0 && <Empty>Sem pessoas registadas.</Empty>}
      </div>
    </>
  );
}
