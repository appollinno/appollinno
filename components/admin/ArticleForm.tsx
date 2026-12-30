"use client";

import { useState } from "react";
import Link from "next/link";
import { PhotoPicker, type Photo } from "@/components/admin/PhotoPicker";
import { SaveBar } from "@/components/admin/SaveBar";
import { useAdminSave } from "@/components/admin/use-admin-save";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { ARTICLE_CATEGORIES } from "@/lib/catalog-options";
import type { JournalArticle } from "@/lib/types";

interface ArticleFormProps {
  article?: JournalArticle;
  library: Photo[];
  /** Used as the date of a new article. */
  today: string;
}

export function ArticleForm({ article, library, today }: ArticleFormProps) {
  const { save, status, errors, edited } = useAdminSave();
  const [form, setForm] = useState({
    title: article?.title ?? "",
    category: article?.category ?? ARTICLE_CATEGORIES[0],
    date: article?.date ?? today,
    excerpt: article?.excerpt ?? "",
    body: article?.body.join("\n\n") ?? "",
  });
  const [hidden, setHidden] = useState(!!article?.hidden);
  const [cover, setCover] = useState<Photo[]>(article ? [article.coverImage] : []);

  const text = (field: keyof typeof form) => ({
    value: form[field],
    error: errors[field],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
      edited();
    },
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const saved = await save<JournalArticle>(
      article ? "PUT" : "POST",
      article ? `/api/admin/articles/${article.id}` : "/api/admin/articles",
      { ...form, hidden, coverImage: cover[0] }
    );
    // A full load, so "New article" is blank next time.
    if (saved && !article) {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(`/admin/content/articles/${saved.id}`);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8 max-w-4xl space-y-8">
      <Card className="space-y-4">
        <Field label="Title" maxLength={120} {...text("title")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category" as="select" options={ARTICLE_CATEGORIES} {...text("category")} />
          <Field label="Date" type="date" {...text("date")} />
        </div>
        <Field label="Summary" as="textarea" rows={2} maxLength={300} {...text("excerpt")} />
        <Field
          label="Article"
          as="textarea"
          rows={16}
          maxLength={15000}
          hint="Leave an empty line between paragraphs."
          {...text("body")}
        />
        <Checkbox
          label="Hide from the Journal"
          hint="Useful while you're still writing."
          checked={hidden}
          onChange={(checked) => {
            setHidden(checked);
            edited();
          }}
        />
      </Card>
      <Card className="space-y-4">
        <h2 className="font-display text-lg">Cover photo</h2>
        <PhotoPicker
          library={library}
          photos={cover}
          max={1}
          error={errors.coverImage}
          onChange={(next) => {
            setCover(next);
            edited();
          }}
        />
      </Card>
      <SaveBar status={status} label={article ? "Save changes" : "Create article"}>
        {article && !article.hidden && (
          <Link href={`/journal/${article.slug}`} className="text-sm underline">
            View in Journal
          </Link>
        )}
      </SaveBar>
    </form>
  );
}
