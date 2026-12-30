import { saveFromAdmin } from "@/lib/admin-api";
import { findArticle, listArticles, saveArticle } from "@/lib/catalog";
import { parseArticle } from "@/lib/catalog-input";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return saveFromAdmin(
    request,
    (input) => {
      const existing = findArticle(id);
      return existing ? parseArticle(input, listArticles(), existing) : null;
    },
    saveArticle
  );
}
