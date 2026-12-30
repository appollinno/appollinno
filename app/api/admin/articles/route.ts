import { saveFromAdmin } from "@/lib/admin-api";
import { listArticles, saveArticle } from "@/lib/catalog";
import { parseArticle } from "@/lib/catalog-input";

export async function POST(request: Request) {
  return saveFromAdmin(request, (input) => parseArticle(input, listArticles()), saveArticle);
}
