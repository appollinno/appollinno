import { CartDrawer } from "@/components/cart/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { StockRefresher } from "@/components/layout/StockRefresher";
import { getBanner } from "@/lib/cached-catalog";

/** Header, footer and cart around every public page. The admin area has its own. */
export async function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <StockRefresher />
      <ScrollProgress />
      <Navbar banner={await getBanner()} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}
