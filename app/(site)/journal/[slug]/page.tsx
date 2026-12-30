import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticleBySlug, getArticles } from "@/lib/cached-catalog";
import { Container } from "@/components/ui/Container";
import { PageTransition } from "@/components/motion/PageTransition";

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      images: [{ url: article.coverImage.url }],
    },
  };
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function JournalArticlePage({ params }: PageProps) {
  return (
    <PageTransition>
      {/* `params` is read inside this boundary so the page can be rebuilt after an
          edit, and so pages added later work without a new deploy. */}
      <Suspense
        fallback={
          <Container size="3xl" className="min-h-screen py-page text-foreground-muted">Loading…</Container>
        }
      >
        <ArticleContent params={params} />
      </Suspense>
    </PageTransition>
  );
}

async function ArticleContent({ params }: PageProps) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  return (
    <Container as="article" size="3xl" className="py-page">
      <Link href="/journal" className="text-sm text-foreground-muted hover:text-foreground">
        ← Coffee Journal
      </Link>

      <p className="mt-6 type-eyebrow text-accent">
        {`${article.category} · ${article.readMinutes} min read`}
      </p>
      <h1 className="mt-2 type-page">
        {article.title}
      </h1>
      <p className="mt-4 text-sm text-foreground-muted">
        {new Date(article.date).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        })}
      </p>

      <div className="relative mt-8 aspect-[16/9] overflow-hidden">
        <Image
          src={article.coverImage.url}
          alt={article.coverImage.alt}
          fill
          priority
          fetchPriority="high"
          sizes="(min-width: 768px) 768px, 100vw"
          className="object-cover"
        />
      </div>

      <div className="prose-coffee mt-10 space-y-5 text-foreground">
        {article.body.map((para, i) => (
          <p key={i} className="leading-relaxed">
            {para}
          </p>
        ))}
      </div>
    </Container>
  );
}
