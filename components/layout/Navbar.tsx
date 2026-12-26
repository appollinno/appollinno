"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/lib/store/cart";

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/our-story", label: "Our Story" },
  { href: "/journal", label: "Coffee Journal" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const toggleCart = useCartStore((s) => s.toggle);
  const itemCount = useCartStore((s) =>
    s.lines.reduce((sum, l) => sum + l.quantity, 0)
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Unscrolled, the bar is transparent. On most routes that sits over the
  // ivory page background, so the default dark text is correct. On the
  // homepage it sits over the hero photograph, where dark-on-dark left the
  // wordmark and links barely legible. Darkening the hero can't fix it —
  // the text itself is dark — so the type inverts to cream for that case
  // only. Scrolled (or mobile menu open) always has a solid background and
  // keeps the normal tokens.
  const overHero = pathname === "/" && !scrolled && !mobileOpen;

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-colors duration-300",
        scrolled || mobileOpen
          ? "bg-background/95 backdrop-blur-sm border-b border-border"
          : overHero
            ? // A real scrim, not a reliance on whatever the hero photo
              // happens to show under the bar. It also keeps the type legible
              // if the image fails to load, and fades out so the hero still
              // reads as full-bleed.
              "bg-gradient-to-b from-charcoal/90 via-charcoal/70 to-transparent"
            : "bg-transparent"
      )}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8"
      >
        <Link
          href="/"
          className={cn(
            "font-display text-xl tracking-tight-display",
            // Note: contrast.spec.ts does NOT cover this text. It skips
            // translucent colours and cannot see photos or gradients, so
            // re-measure rendered pixels if the hero image or scrim changes.
            overHero ? "text-cream/90" : "text-foreground"
          )}
        >
          Appollo
          <span className={overHero ? undefined : "text-accent"}>.</span>
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(
                  "text-sm font-medium transition-colors",
                  overHero
                    ? "text-cream/85 hover:text-cream"
                    : "text-foreground-muted hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-4">
          <Link
            href="/shop?focus=search"
            aria-label="Search products"
            className={cn(
              "hidden transition-colors sm:block",
              overHero
                ? "text-cream/85 hover:text-cream"
                : "text-foreground-muted hover:text-foreground"
            )}
          >
            <Search size={20} />
          </Link>
          <Link
            href="/account"
            aria-label="Account"
            className={cn(
              "hidden transition-colors sm:block",
              overHero
                ? "text-cream/85 hover:text-cream"
                : "text-foreground-muted hover:text-foreground"
            )}
          >
            <User size={20} />
          </Link>
          <button
            type="button"
            onClick={toggleCart}
            aria-label={`Open cart, ${itemCount} items`}
            className={cn(
              "relative transition-colors",
              overHero
                ? "text-cream/85 hover:text-cream"
                : "text-foreground-muted hover:text-foreground"
            )}
          >
            <ShoppingBag size={20} />
            {itemCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-accent-foreground">
                {itemCount}
              </span>
            )}
          </button>
          <button
            type="button"
            className={cn(
              "transition-colors md:hidden",
              overHero
                ? "text-cream/85 hover:text-cream"
                : "text-foreground-muted hover:text-foreground"
            )}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
            className="overflow-hidden border-t border-border bg-background md:hidden"
          >
            <ul className="flex flex-col gap-1 px-5 py-4">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block py-3 text-base font-medium text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 text-base font-medium text-foreground"
                >
                  Account
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
