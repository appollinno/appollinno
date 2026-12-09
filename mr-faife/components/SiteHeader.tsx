import Link from "next/link";
import { restaurant, whatsappLink, reserveMessage } from "@/data/restaurant";

const nav = [
  { href: "/menu", label: "Menu" },
  { href: "/bar", label: "Bar" },
  { href: "/#chef", label: "O Chef" },
  { href: "/#visitar", label: "Visitar" },
];

/**
 * Uses a native <details> disclosure for the mobile menu, so navigation works
 * with no JavaScript at all and gets correct expand/collapse semantics free.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-ink-line/60 bg-ink/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link href="/" className="group flex items-baseline gap-2.5 text-bone">
          <span className="font-script text-4xl leading-none sm:text-[2.75rem]">
            Mr.Faife
          </span>
          <span className="hidden text-[0.65rem] uppercase tracking-[0.3em] text-muted-ink sm:inline">
            {restaurant.tagline}
          </span>
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-8 md:flex">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="text-sm tracking-wide text-bone/85 transition-colors hover:text-ember"
            >
              {n.label}
            </Link>
          ))}
          <a
            href={whatsappLink(reserveMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-ember px-5 py-2 text-sm font-medium text-ember transition-colors hover:bg-ember hover:text-ink"
          >
            Reservar
          </a>
        </nav>

        <details className="relative md:hidden [&[open]_.bar-top]:translate-y-[5px] [&[open]_.bar-top]:rotate-45 [&[open]_.bar-bot]:-translate-y-[5px] [&[open]_.bar-bot]:-rotate-45 [&[open]_.bar-mid]:opacity-0">
          <summary
            className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full border border-ink-line text-bone [&::-webkit-details-marker]:hidden"
            aria-label="Abrir menu de navegação"
          >
            <span className="sr-only">Menu</span>
            <span aria-hidden className="flex w-5 flex-col gap-[3px]">
              <span className="bar-top block h-[2px] w-full bg-bone transition-transform" />
              <span className="bar-mid block h-[2px] w-full bg-bone transition-opacity" />
              <span className="bar-bot block h-[2px] w-full bg-bone transition-transform" />
            </span>
          </summary>
          <nav
            aria-label="Principal"
            className="absolute right-0 top-14 w-60 rounded-2xl border border-ink-line bg-ink p-2 shadow-2xl"
          >
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="block rounded-xl px-4 py-3 text-bone/90 hover:bg-ink-soft hover:text-ember"
              >
                {n.label}
              </Link>
            ))}
            <a
              href={whatsappLink(reserveMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block rounded-xl bg-ember px-4 py-3 text-center font-medium text-ink"
            >
              Reservar no WhatsApp
            </a>
          </nav>
        </details>
      </div>
    </header>
  );
}
