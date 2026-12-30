import type { Metadata } from "next";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteChrome>
      <Container size="xl" className="py-page text-center">
        <h1 className="type-section">We can&apos;t find that page</h1>
        <p className="mt-3 text-foreground-muted">
          It may have moved, or the coffee may no longer be on sale.
        </p>
        <Button href="/shop" className="mt-8">
          Shop Coffee
        </Button>
      </Container>
    </SiteChrome>
  );
}
