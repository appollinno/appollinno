import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductDetails } from "@/components/product/ProductDetails";
import { AddToCartForm } from "@/components/product/AddToCartForm";
import { SaveButton } from "@/components/product/SaveButton";
import { ReviewsList } from "@/components/product/ReviewsList";
import { RelatedProducts } from "@/components/product/RelatedProducts";
import { RoastMeter } from "@/components/ui/RoastMeter";
import { JsonLd } from "@/components/seo/JsonLd";
import { PRODUCTS, getProductBySlug, getRelatedProducts } from "@/lib/data/products";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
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

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const related = getRelatedProducts(product);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: product.description,
          image: product.images.map((i) => i.url),
          brand: { "@type": "Brand", name: "Appollo Coffee Shop" },
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          },
          offers: product.variants.map((v) => ({
            "@type": "Offer",
            name: v.label,
            sku: v.sku,
            price: (v.priceCents / 100).toFixed(2),
            priceCurrency: "USD",
            availability:
              v.stock > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
          })),
        }}
      />
      <div className="mx-auto max-w-7xl px-5 pt-24 md:px-8 md:pt-28">
        <nav aria-label="Breadcrumb" className="text-sm text-foreground-muted">
          <Link href="/shop" className="underline-offset-4 hover:text-foreground hover:underline">
            Shop
          </Link>{" "}
          / <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="mt-6 grid gap-10 md:grid-cols-12 md:gap-14">
          <div className="md:col-span-7">
            <ProductGallery images={product.images} />
          </div>

          <div className="md:sticky md:top-24 md:col-span-5 md:self-start">
            <h1 className="text-balance font-display text-5xl leading-[0.95] tracking-tight-display lg:text-6xl">
              {product.name}
            </h1>
            <p className="mt-4 text-lg text-foreground-muted">{product.tagline}</p>

            <dl className="mt-8 border-t border-border text-sm">
              <div className="flex items-center justify-between gap-6 border-b border-border py-3">
                <dt className="text-foreground-muted">Roast</dt>
                <dd>
                  <RoastMeter level={product.roastLevel} />
                </dd>
              </div>
              <div className="flex justify-between gap-6 border-b border-border py-3">
                <dt className="text-foreground-muted">Type</dt>
                <dd>{product.category}</dd>
              </div>
              <div className="flex justify-between gap-6 border-b border-border py-3">
                <dt className="text-foreground-muted">Rating</dt>
                <dd>
                  <a href="#reviews" className="data-figures underline underline-offset-4">
                    {product.rating.toFixed(1)} from {product.reviewCount} reviews
                  </a>
                </dd>
              </div>
            </dl>

            <div className="mt-8">
              <AddToCartForm product={product} />
              <SaveButton productId={product.id} />
            </div>
          </div>
        </div>
      </div>

      <ProductDetails product={product} />

      <div className="mx-auto max-w-7xl px-5 pb-28 md:px-8">
        <ReviewsList product={product} />
        <RelatedProducts products={related} />
      </div>
    </>
  );
}
