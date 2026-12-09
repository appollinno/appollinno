import type { Metadata } from "next";
import Image from "next/image";
import { barSections, formatDrinkPrice } from "@/data/bar";
import { whatsappLink, reserveMessage } from "@/data/restaurant";

export const metadata: Metadata = {
  title: "Bar — coquetelaria, gin, whisky e vinhos",
  description:
    "Carta de bar do Mr. Faife em Fomento, Matola: coquetéis de assinatura, " +
    "caipirinhas, gin, whisky, cognac, vinhos, champanhes e cervejas geladas.",
  alternates: { canonical: "/bar" },
};

export default function BarPage() {
  return (
    <>
      <header className="relative isolate overflow-hidden bg-ink py-24 text-bone sm:py-28">
        <Image
          src="/img/cerveja.jpg"
          alt=""
          aria-hidden
          fill
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-ink/75" />
        <div className="mx-auto max-w-6xl px-5 text-center sm:px-8">
          <h1 className="text-balance font-display text-5xl sm:text-6xl">
            Coquetelaria de excelência
          </h1>
          <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-muted-ink">
            Cada drink é cuidadosamente elaborado, combinando criatividade, técnica
            apurada e os melhores ingredientes. Venha brindar momentos inesquecíveis.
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

      <nav
        aria-label="Secções do bar"
        className="sticky top-[4.25rem] z-40 border-b border-bone-line bg-bone/95 backdrop-blur"
      >
        <ul className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-5 py-3 sm:px-8">
          {barSections.map((s) => (
            <li key={s.slug}>
              <a
                href={`#${s.slug}`}
                className="block whitespace-nowrap rounded-full border border-bone-line px-4 py-2 text-sm transition-colors hover:border-ember hover:text-ember-ink"
              >
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mx-auto max-w-5xl px-5 pb-24 sm:px-8">
        <div className="grid gap-x-14 md:grid-cols-2">
          {barSections.map((s) => (
            <section key={s.slug} id={s.slug} className="scroll-mt-36 break-inside-avoid pt-14">
              <h2 className="font-display text-3xl">{s.title}</h2>
              {s.note ? (
                <p className="mt-2 text-sm text-muted-bone">{s.note}</p>
              ) : null}
              <div aria-hidden className="mt-4 h-px w-16 rule-ember" />
              <ul className="mt-5">
                {s.items.map(([name, price]) => (
                  <li
                    key={`${s.slug}-${name}`}
                    className="flex items-baseline justify-between gap-3 border-b border-bone-line py-2.5 last:border-0"
                  >
                    <span className="text-sm sm:text-base">{name}</span>
                    <span
                      aria-hidden
                      className="mx-1 hidden h-px flex-1 self-center border-b border-dotted border-bone-line sm:block"
                    />
                    <span className="whitespace-nowrap text-sm font-semibold text-ember-ink sm:text-base">
                      {formatDrinkPrice(price)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
