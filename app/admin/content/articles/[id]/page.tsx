import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { ArticleForm } from "@/components/admin/ArticleForm";
import { findArticle } from "@/lib/catalog";
import { photoLibrary } from "@/lib/data/images";

export default function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <AdminPage title="Edit article" back={{ href: "/admin/content", label: "Content & Promotions" }}>
      {async () => {
        const article = findArticle((await params).id);
        if (!article) notFound();
        return (
          <ArticleForm
            key={article.id}
            article={article}
            library={photoLibrary()}
            today={article.date}
          />
        );
      }}
    </AdminPage>
  );
}
