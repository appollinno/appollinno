import { AdminPage } from "@/components/admin/AdminPage";
import { ArticleForm } from "@/components/admin/ArticleForm";
import { photoLibrary } from "@/lib/data/images";

export default function NewArticlePage() {
  return (
    <AdminPage title="New article" back={{ href: "/admin/content", label: "Content & Promotions" }}>
      {() => (
        <ArticleForm library={photoLibrary()} today={new Date().toISOString().slice(0, 10)} />
      )}
    </AdminPage>
  );
}
