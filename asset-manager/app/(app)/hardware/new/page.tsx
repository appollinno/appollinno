import { AssetForm } from "@/components/forms";
import { PageHeader } from "@/components/ui";
import { createAssetAction } from "@/app/actions";
import { requireAdmin } from "@/lib/auth";
import { selectOptions } from "@/lib/queries";

export const metadata = { title: "Novo activo" };

export default async function NewAssetPage() {
  await requireAdmin();
  const opts = selectOptions();
  const ready = opts.statuses.find((s) => s.name === "Ready to Deploy")?.id;
  return (
    <>
      <PageHeader title="Novo activo" subtitle="Registe um equipamento no inventário" />
      <AssetForm action={createAssetAction} options={opts} defaults={{ status_id: ready }} submitLabel="Criar activo" />
    </>
  );
}
