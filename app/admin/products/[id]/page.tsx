import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { ProductForm } from "@/components/admin/ProductForm";
import { findProduct } from "@/lib/catalog";
import { photoLibrary } from "@/lib/data/images";

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <AdminPage title="Edit product" back={{ href: "/admin/products", label: "Products" }}>
      {async () => {
        const product = findProduct((await params).id);
        if (!product) notFound();
        return <ProductForm key={product.id} product={product} library={photoLibrary()} />;
      }}
    </AdminPage>
  );
}
