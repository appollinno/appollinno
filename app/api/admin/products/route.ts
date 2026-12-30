import { saveFromAdmin } from "@/lib/admin-api";
import { listProducts, saveProduct } from "@/lib/catalog";
import { parseProduct } from "@/lib/catalog-input";

export async function POST(request: Request) {
  return saveFromAdmin(request, (input) => parseProduct(input, listProducts()), saveProduct);
}
