import { AdminPage } from "@/components/admin/AdminPage";
import { ProductForm } from "@/components/admin/ProductForm";
import { photoLibrary } from "@/lib/data/images";

export default function NewProductPage() {
  return (
    <AdminPage title="New product" back={{ href: "/admin/products", label: "Products" }}>
      {() => <ProductForm library={photoLibrary()} />}
    </AdminPage>
  );
}
