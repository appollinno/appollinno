import { notFound } from "next/navigation";
import { AssetForm } from "@/components/forms";
import { PageHeader } from "@/components/ui";
import { updateAssetAction } from "@/app/actions";
import { requireAdmin } from "@/lib/auth";
import { getAsset, selectOptions } from "@/lib/queries";

export const metadata = { title: "Editar activo" };

export default async function EditAssetPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  const asset = Number.isInteger(id) ? getAsset(id) : undefined;
  if (!asset) notFound();
  return (
    <>
      <PageHeader title={`Editar ${asset.asset_tag ?? asset.name}`} />
      <AssetForm
        action={updateAssetAction.bind(null, id)}
        options={selectOptions()}
        defaults={asset}
        submitLabel="Guardar alterações"
      />
    </>
  );
}
