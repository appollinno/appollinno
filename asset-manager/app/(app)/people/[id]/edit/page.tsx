import { notFound } from "next/navigation";
import { PersonForm } from "@/components/forms";
import { PageHeader } from "@/components/ui";
import { savePersonAction } from "@/app/actions";
import { requireAdmin } from "@/lib/auth";
import { getPerson, selectOptions } from "@/lib/queries";

export const metadata = { title: "Editar pessoa" };

export default async function EditPersonPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  const p = Number.isInteger(id) ? getPerson(id) : undefined;
  if (!p) notFound();
  return (
    <>
      <PageHeader title={`Editar ${p.name}`} />
      <PersonForm action={savePersonAction.bind(null, id)} defaults={p} locations={selectOptions().locations} submitLabel="Guardar" isEdit />
    </>
  );
}
