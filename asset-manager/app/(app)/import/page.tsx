import { requireAdmin } from "@/lib/auth";
import { resetInventoryAction } from "@/app/actions";
import { ImportWizard } from "@/components/ImportWizard";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Importar Excel" };

export default async function ImportPage({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  await requireAdmin();
  const { reset } = await searchParams;
  return (
    <>
      <PageHeader
        title="Importar inventário (Excel)"
        subtitle="Suporta as folhas mensais de laptops (Asset Number Pro Ctrl, Custodian Notes IT, Status…), o “Assets In Service Report” e as folhas de desktops/retirados."
      />
      <ImportWizard />

      <section className="card mt-10 border-red-200 p-5">
        <h2 className="font-semibold text-red-700">Zona de perigo</h2>
        <p className="mb-3 mt-1 text-sm text-slate-600">
          Apaga todos os activos, pessoas, modelos e histórico (ex. para remover os dados de demonstração antes da primeira
          importação real). Escreva <code>APAGAR</code> para confirmar.
        </p>
        {reset === "done" && <p className="mb-3 text-sm text-emerald-700">Inventário apagado.</p>}
        {reset === "confirm" && <p className="mb-3 text-sm text-red-600">Confirmação incorrecta.</p>}
        <form action={resetInventoryAction} className="flex gap-2">
          <input name="confirm" placeholder="APAGAR" aria-label="Confirmação" className="input max-w-40" />
          <button className="btn-danger">Apagar inventário</button>
        </form>
      </section>
    </>
  );
}
