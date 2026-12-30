"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/shop/ProductCard";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Product } from "@/lib/types";

export function BestSellers({ products }: { products: Product[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  function scrollBy(dir: 1 | -1) {
    scrollerRef.current?.scrollBy({ left: dir * 340, behavior: "smooth" });
  }

  return (
    <section className="bg-surface py-section">
      <Container>
        <SectionHeading
          eyebrow="Customer Favourites"
          title="Best Sellers"
          action={
            <div className="hidden gap-2 md:flex">
              <button
                type="button"
                onClick={() => scrollBy(-1)}
                aria-label="Scroll left"
                className="flex h-10 w-10 items-center justify-center border border-control text-foreground hover:bg-foreground hover:text-background"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => scrollBy(1)}
                aria-label="Scroll right"
                className="flex h-10 w-10 items-center justify-center border border-control text-foreground hover:bg-foreground hover:text-background"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          }
        />

        <motion.div
          ref={scrollerRef}
          className="mt-10 flex gap-6 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product) => (
            <div key={product.id} className="w-56 shrink-0 sm:w-64">
              <ProductCard product={product} />
            </div>
          ))}
        </motion.div>
      </Container>
    </section>
  );
}
