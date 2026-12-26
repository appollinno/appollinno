import Link from "next/link";
import { InstagramIcon, FacebookIcon, YoutubeIcon } from "@/components/icons/SocialIcons";
import { NewsletterForm } from "@/components/home/NewsletterForm";
import { CopyrightYear } from "@/components/layout/CopyrightYear";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "All Coffee" },
      { href: "/shop?category=Single+Origin", label: "Single Origin" },
      { href: "/shop?category=Blends", label: "Blends" },
      { href: "/shop?category=Decaf", label: "Decaf" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/our-story", label: "Our Story" },
      { href: "/journal", label: "Coffee Journal" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/account", label: "My Account" },
      { href: "/account/orders", label: "Order Tracking" },
      { href: "/contact", label: "Shipping & Returns" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-charcoal text-cream">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-20 md:px-8 md:pt-28">
        <div className="mb-20 grid gap-8 border-b border-cream/20 pb-16 md:mb-16 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <h2 className="font-display text-4xl leading-none tracking-tight-display md:text-6xl">
              Join the Appollo List
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-cream/80">
              Roast-day notifications, brewing guides, and 10% off your first
              order — no spam, unsubscribe anytime.
            </p>
          </div>
          <div className="md:col-span-5">
            <NewsletterForm />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <p className="font-display text-3xl tracking-tight-display">
              Appollo<span className="text-caramel">.</span>
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/70">
              Specialty coffee, roasted in small batches and sourced with
              purpose. Wake up the beans.
            </p>
            <div className="mt-6 flex items-center gap-4 text-cream/70">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Appollo Coffee Shop on Instagram"
                className="transition-colors hover:text-cream"
              >
                <InstagramIcon size={18} />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Appollo Coffee Shop on Facebook"
                className="transition-colors hover:text-cream"
              >
                <FacebookIcon size={18} />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Appollo Coffee Shop on YouTube"
                className="transition-colors hover:text-cream"
              >
                <YoutubeIcon size={18} />
              </a>
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold text-cream">
                {col.title}
              </h3>
              <ul className="mt-3">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="flex min-h-10 items-center text-sm text-cream/80 underline-offset-4 transition-colors hover:text-cream hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-cream/20 pt-8 text-xs text-cream/75 md:flex-row md:items-center md:justify-between">
          <p>
            © <CopyrightYear /> Appollo Coffee Shop. All rights
            reserved.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/contact" className="hover:text-cream">
              Business Info
            </Link>
            <Link href="/credits" className="hover:text-cream">
              Image Credits
            </Link>
            <span>Maputo · Mozambique</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
