"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/lib/store/cart";
import type { Banner } from "@/lib/types";
import { DURATION, EASE_OUT } from "@/lib/motion";

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/our-story", label: "Our Story" },
  { href: "/journal", label: "Coffee Journal" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({ banner }: { banner: Banner | null }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isSolid = scrolled || mobileOpen;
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

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMobileOpen(false);
      menuButtonRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-colors duration-300",
        isSolid
          ? "bg-background/95 backdrop-blur-sm border-b border-border"
          : "bg-transparent"
      )}
    >
      {banner && (
        <p className="bg-coffee px-5 py-2 text-center text-xs text-ivory">
          {banner.text}
          {banner.linkHref && (
            <Link href={banner.linkHref} className="ml-2 font-semibold underline">
              {banner.linkLabel}
            </Link>
          )}
        </p>
      )}
      <nav
        aria-label="Primary"
        className={cn(
          "mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8",
          // Light text while the homepage photo is behind it; see globals.css.
          !isSolid && "on-dark-over-hero"
        )}
      >
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="font-display text-xl tracking-tight-display text-foreground"
        >
          Appollo
          <span className="text-accent">.</span>
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-sm font-medium text-foreground-muted transition-colors hover:text-foreground"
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
            className="hidden text-foreground-muted transition-colors hover:text-foreground sm:block"
          >
            <Search size={20} />
          </Link>
          <Link
            href="/account"
            aria-label="Account"
            className="hidden text-foreground-muted transition-colors hover:text-foreground sm:block"
          >
            <User size={20} />
          </Link>
          <button
            type="button"
            onClick={toggleCart}
            aria-label={`Open cart, ${itemCount} items`}
            className="relative text-foreground-muted transition-colors hover:text-foreground"
          >
            <ShoppingBag size={20} />
            {itemCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-accent-foreground">
                {itemCount}
              </span>
            )}
          </button>
          <button
            ref={menuButtonRef}
            type="button"
            className="text-foreground-muted transition-colors hover:text-foreground md:hidden"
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
            transition={{ duration: prefersReducedMotion ? 0 : DURATION.fast, ease: EASE_OUT }}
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
