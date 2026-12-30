import { saveFromAdmin } from "@/lib/admin-api";
import { findProduct, listProducts, saveProduct } from "@/lib/catalog";
import { parseProduct } from "@/lib/catalog-input";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return saveFromAdmin(
    request,
    (input) => {
      const existing = findProduct(id);
      return existing ? parseProduct(input, listProducts(), existing) : null;
    },
    saveProduct
  );
}
