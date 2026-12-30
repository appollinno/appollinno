import { saveFromAdmin } from "@/lib/admin-api";
import { saveBanner } from "@/lib/catalog";
import { parseBanner } from "@/lib/catalog-input";

export async function PUT(request: Request) {
  return saveFromAdmin(request, parseBanner, saveBanner);
}
