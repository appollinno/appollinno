import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/utils";
import { JOURNAL_ARTICLES, getArticleBySlug } from "@/lib/data/journal";

export function generateStaticParams() {
  return JOURNAL_ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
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

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const [opening, ...body] = article.body;
  const position = JOURNAL_ARTICLES.indexOf(article);
  const next = [1, 2].map((n) => JOURNAL_ARTICLES[(position + n) % JOURNAL_ARTICLES.length]);

  return (
    <article className="mx-auto max-w-7xl px-5 pb-28 pt-28 md:px-8 md:pt-36">
      <Link
        href="/journal"
        className="text-sm text-foreground-muted underline-offset-4 hover:text-foreground hover:underline"
      >
        ← Coffee Journal
      </Link>
      <h1 className="mt-6 max-w-5xl text-balance font-display text-5xl leading-[0.95] tracking-tight-display md:text-8xl">
        {article.title}
      </h1>

      <div className="relative mt-10 aspect-[4/3] overflow-hidden md:mt-14 md:aspect-[21/10]">
        <Image
          src={article.coverImage.url}
          alt={article.coverImage.alt}
          fill
          preload
          sizes="(min-width: 1280px) 1216px, 100vw"
          className="object-cover"
        />
      </div>

      <div className="mt-10 grid gap-10 md:mt-16 md:grid-cols-12">
        <dl className="grid grid-cols-3 gap-4 self-start border-t border-border pt-4 text-sm md:sticky md:top-28 md:col-span-3 md:grid-cols-1">
          <div>
            <dt className="text-foreground-muted">Topic</dt>
            <dd className="mt-0.5 font-medium text-accent">{article.category}</dd>
          </div>
          <div>
            <dt className="text-foreground-muted">Published</dt>
            <dd className="mt-0.5 font-medium">{formatDate(article.date)}</dd>
          </div>
          <div>
            <dt className="text-foreground-muted">Reading time</dt>
            <dd className="mt-0.5 font-medium">{article.readMinutes} minutes</dd>
          </div>
        </dl>

        <div className="md:col-span-8 md:col-start-5">
          <p className="text-pretty font-display text-2xl leading-snug md:text-4xl md:leading-[1.2]">
            {opening}
          </p>
          <div className="mt-8 max-w-[65ch] space-y-6 text-lg leading-[1.75]">
            {body.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
        </div>
      </div>

      <section className="mt-24 border-t border-border pt-10">
        <h2 className="font-display text-3xl tracking-tight-display">Keep reading</h2>
        <ul className="mt-8 grid gap-x-8 gap-y-10 md:grid-cols-2">
          {next.map((a) => (
            <li key={a.id}>
              <Link href={`/journal/${a.slug}`} className="group block">
                <div className="relative aspect-[16/10] overflow-hidden bg-surface">
                  <Image
                    src={a.coverImage.url}
                    alt={a.coverImage.alt}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-4 font-display text-2xl leading-tight underline-offset-4 group-hover:underline">
                  {a.title}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
