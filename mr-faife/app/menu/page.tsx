import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { categories } from "@/data/menu";
import { DishRow } from "@/components/DishRow";
import { restaurant, whatsappLink, reserveMessage } from "@/data/restaurant";

export const metadata: Metadata = {
  title: "Menu — carnes, mariscos, pizzas e tapas",
  description:
    "Menu completo do Restaurante Mr. Faife em Fomento, Matola: entradas e tapas, " +
    "pastas e pizzas, carnes na brasa, mariscos e sobremesas, com preços em meticais.",
  alternates: { canonical: "/menu" },
};

export default function MenuPage() {
  return (
    <>
      <header className="relative isolate overflow-hidden bg-ink py-24 text-bone sm:py-28">
        <Image
          src="/img/mesa.webp"
          alt=""
          aria-hidden
          fill
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-ink/75" />
        <div className="mx-auto max-w-6xl px-5 text-center sm:px-8">
          <h1 className="font-display text-5xl sm:text-6xl">Menu</h1>
          <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-muted-ink">
            Todos os preços em meticais (MZN). Para encomendas e reservas,
            fale connosco pelo WhatsApp.
          </p>
          <a
            href={whatsappLink(reserveMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-block rounded-full bg-ember px-7 py-3 font-medium text-ink"
          >
            Reservar mesa
          </a>
        </div>
      </header>

      {/* sticky in-page category nav */}
      <nav
        aria-label="Categorias do menu"
        className="sticky top-[4.25rem] z-40 border-b border-bone-line bg-bone/95 backdrop-blur"
      >
        <ul className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-5 py-3 sm:px-8">
          {categories.map((c) => (
            <li key={c.slug}>
              <a
                href={`#${c.slug}`}
                className="block whitespace-nowrap rounded-full border border-bone-line px-4 py-2 text-sm transition-colors hover:border-ember hover:text-ember-ink"
              >
                {c.name}
              </a>
            </li>
          ))}
          <li>
            <Link
              href="/bar"
              className="block whitespace-nowrap rounded-full border border-bone-line px-4 py-2 text-sm transition-colors hover:border-ember hover:text-ember-ink"
            >
              Bar
            </Link>
          </li>
        </ul>
      </nav>

      <div className="mx-auto max-w-4xl px-5 pb-24 sm:px-8">
        {categories.map((cat) => (
          <section key={cat.slug} id={cat.slug} className="scroll-mt-36 pt-16">
            <h2 className="font-display text-4xl sm:text-5xl">{cat.name}</h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-muted-bone">{cat.blurb}</p>
            <div aria-hidden className="mt-6 h-px w-20 rule-ember" />

            {cat.groups.map((g, i) => (
              <div key={g.title ?? i} className="mt-10">
                {g.title ? (
                  <h3 className="mb-2 text-xs uppercase tracking-[0.3em] text-ember-ink">
                    {g.title}
                  </h3>
                ) : null}
                <ul>
                  {g.items.map((d) => (
                    <DishRow key={`${cat.slug}-${g.title ?? ""}-${d.name}`} dish={d} />
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ))}

        <p className="mt-20 rounded-2xl border border-bone-line bg-paper p-6 text-sm leading-relaxed text-muted-bone">
          Os preços podem ser alterados sem aviso prévio. Para confirmar
          disponibilidade de pratos do dia, contacte-nos pelo{" "}
          <a href={`tel:${restaurant.phoneE164}`} className="font-medium text-ember-ink hover:underline">
            {restaurant.phoneDisplay}
          </a>.
        </p>
      </div>
    </>
  );
}
