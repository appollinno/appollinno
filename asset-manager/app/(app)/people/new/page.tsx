import { PersonForm } from "@/components/forms";
import { PageHeader } from "@/components/ui";
import { savePersonAction } from "@/app/actions";
import { requireAdmin } from "@/lib/auth";
import { selectOptions } from "@/lib/queries";

export const metadata = { title: "Nova pessoa" };

export default async function NewPersonPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Nova pessoa" />
      <PersonForm action={savePersonAction.bind(null, null)} locations={selectOptions().locations} submitLabel="Criar" />
    </>
  );
}
