import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductDetails } from "@/components/product/ProductDetails";
import { AddToCartForm } from "@/components/product/AddToCartForm";
import { SaveButton } from "@/components/product/SaveButton";
import { ReviewsList } from "@/components/product/ReviewsList";
import { RelatedProducts } from "@/components/product/RelatedProducts";
import { ProductJsonLd } from "@/components/product/ProductJsonLd";
import { getProductBySlug, getProducts, getRelatedProducts } from "@/lib/cached-catalog";
import { Container } from "@/components/ui/Container";
import { PageTransition } from "@/components/motion/PageTransition";

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  return {
    title: product.name,
    description: product.tagline,
    openGraph: {
      title: product.name,
      description: product.tagline,
      images: [{ url: product.images[0].url }],
    },
  };
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function ProductPage({ params }: PageProps) {
  return (
    <PageTransition>
      {/* `params` is read inside this boundary so the page can be rebuilt after an
          edit, and so pages added later work without a new deploy. */}
      <Suspense
        fallback={
          <Container className="min-h-screen py-page text-foreground-muted">Loading…</Container>
        }
      >
        <ProductContent params={params} />
      </Suspense>
    </PageTransition>
  );
}

async function ProductContent({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product);

  return (
    <Container className="py-page">
      <Suspense fallback={null}>
        <ProductJsonLd product={product} />
      </Suspense>
      <nav aria-label="Breadcrumb" className="text-sm text-foreground-muted">
        <Link href="/shop" className="hover:text-foreground">
          Shop
        </Link>{" "}
        / <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-12 md:grid-cols-2">
        <ProductGallery images={product.images} slug={product.slug} />

        <div>
          <p className="type-eyebrow text-accent">
            {product.category}
          </p>
          <h1 className="mt-2 type-page">
            {product.name}
          </h1>
          <p className="mt-2 text-foreground-muted">{product.tagline}</p>

          <div className="mt-8">
            <AddToCartForm product={product} />
            <SaveButton productId={product.id} />
          </div>
        </div>
      </div>

      <ProductDetails product={product} />
      <ReviewsList product={product} />
      <RelatedProducts products={related} />
    </Container>
  );
}
