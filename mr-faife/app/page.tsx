import Link from "next/link";
import Image from "next/image";
import {
  restaurant, promos, testimonials, chef, whatsappLink, reserveMessage,
} from "@/data/restaurant";
import { categories } from "@/data/menu";
import { ChurrascoVideo } from "@/components/ChurrascoVideo";

export default function Home() {
  return (
    <>
      {/* ---------------------------------------------------------------- hero */}
      <section className="relative isolate flex min-h-[88vh] items-center justify-center overflow-hidden bg-ink text-bone">
        <Image
          src="/img/hero-brasa.webp"
          alt={`Carne na brasa no ${restaurant.legalName}, ${restaurant.address.district}, ${restaurant.address.city}`}
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover"
        />
        {/* this frame is already dark above the grill, where the wordmark sits,
            so the scrim only has to hold the lower half: a heavier one greys
            the flames out and the warmth is the point. */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/70 via-ink/55 to-ink/92" />

        <div className="mx-auto max-w-3xl px-5 py-24 text-center sm:px-8">
          <h1 className="sr-only">
            {restaurant.legalName} — {restaurant.tagline} em {restaurant.address.district}, {restaurant.address.city}
          </h1>
          <p aria-hidden className="font-script text-[5.5rem] leading-[0.8] sm:text-[8rem]">
            Mr.Faife
          </p>
          <p className="mt-6 font-display text-2xl tracking-wide sm:text-3xl">
            {restaurant.tagline}
          </p>
          <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-bone/85">
            Churrasco na brasa, mariscos frescos e tapas da casa em{" "}
            {restaurant.address.district}, {restaurant.address.city}.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/menu"
              className="w-full rounded-full bg-ember px-8 py-3.5 font-medium text-ink transition-transform hover:scale-[1.03] sm:w-auto"
            >
              Ver o menu
            </Link>
            <a
              href={whatsappLink(reserveMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full rounded-full border border-bone/40 px-8 py-3.5 font-medium transition-colors hover:border-ember hover:text-ember sm:w-auto"
            >
              Reservar mesa
            </a>
          </div>

          <p className="mt-8 text-sm text-bone/70">
            Terça a Quinta 10:00–22:00 · Sexta a Domingo 10:00–02:00
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------------ welcome */}
      <section className="mx-auto max-w-4xl px-5 py-20 text-center sm:px-8 sm:py-28">
        <h2 className="text-balance font-display text-4xl leading-tight sm:text-5xl">
          Bem-vindo ao seu refúgio de sabor e sofisticação
        </h2>
        <div aria-hidden className="mx-auto mt-7 h-px w-24 rule-ember" />
        <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-muted-bone">
          No {restaurant.name} oferecemos mais do que refeições: proporcionamos uma
          experiência gastronómica única, onde o conforto, o requinte e o sabor se
          encontram. Cada prato é cuidadosamente preparado com ingredientes
          selecionados e um toque especial do nosso chef.
        </p>
      </section>

      {/* ----------------------------------------------------------- churrasco */}
      <section className="relative isolate overflow-hidden bg-ink py-24 text-bone sm:py-32">
        <ChurrascoVideo poster="/img/interior.jpg" src="/img/churrasco.mp4" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-ink/55" />
        <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
          <h2 className="text-balance font-display text-4xl leading-tight sm:text-5xl">
            Descubra o sabor do churrasco premium
          </h2>
          <p className="mt-5 text-sm uppercase tracking-[0.3em] text-ember">
            Preparado com mestria e paixão
          </p>
        </div>
      </section>

      {/* ---------------------------------------------------------------- chef */}
      <section id="chef" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-ink-soft">
            <Image
              src="/img/chefs.webp"
              alt={`A equipa do chef ${chef.name} no ${restaurant.legalName}`}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-ember-ink">O Chef</p>
            <h2 className="mt-5 text-balance font-display text-4xl leading-tight sm:text-5xl">
              “{chef.headline}”
            </h2>
            <p className="mt-7 leading-relaxed text-muted-bone">{chef.bio}</p>
            <blockquote className="mt-7 border-l-2 border-ember pl-6 text-lg italic leading-relaxed">
              {chef.quote}
            </blockquote>
            <p className="mt-6 font-script text-5xl leading-none">{chef.name}</p>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- menus */}
      <section className="bg-ink py-20 text-bone sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="text-center">
            <h2 className="font-display text-4xl sm:text-5xl">Explore os nossos menus</h2>
            <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-muted-ink">
              Uma seleção cuidadosamente preparada de grelhados, churrascos, massas,
              pizzas, frutos do mar e sobremesas.
            </p>
          </div>

          <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/menu#${c.slug}`}
                  className="group relative flex h-64 flex-col justify-end overflow-hidden rounded-2xl border border-ink-line p-6 transition-colors hover:border-ember"
                >
                  <Image
                    src={c.hero}
                    alt=""
                    aria-hidden
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover opacity-45 transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* the blurb sits over a photograph, so the scrim has to be
                      strong enough that the text never depends on which part
                      of the image is behind it. */}
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/80 to-ink/30" />
                  <h3 className="relative font-display text-2xl">{c.name}</h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-bone/80">{c.blurb}</p>
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/bar"
                className="group relative flex h-64 flex-col justify-end overflow-hidden rounded-2xl border border-ink-line p-6 transition-colors hover:border-ember"
              >
                <Image
                  src="/img/cocktail.webp"
                  alt=""
                  aria-hidden
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover opacity-45 transition-transform duration-500 group-hover:scale-105"
                />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/80 to-ink/30" />
                <h3 className="relative font-display text-2xl">Bar</h3>
                <p className="relative mt-2 text-sm leading-relaxed text-bone/80">
                  Coquetelaria de assinatura, gin, whisky, vinhos e cervejas geladas.
                </p>
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------------------- promos */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <h2 className="text-center font-display text-4xl sm:text-5xl">Promoções da semana</h2>
        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {promos.map((p) => (
            <li
              key={p.title}
              className="rounded-2xl border border-bone-line bg-paper p-8 transition-shadow hover:shadow-lg"
            >
              <p className="text-xs uppercase tracking-[0.25em] text-ember-ink">{p.day}</p>
              <h3 className="mt-4 font-display text-2xl">{p.title}</h3>
              <p className="mt-3 leading-relaxed text-muted-bone">{p.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* -------------------------------------------------------- testimonials */}
      <section className="bg-paper py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="text-center font-display text-4xl sm:text-5xl">
            Na imprensa e recomendações
          </h2>
          <ul className="mt-14 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <li key={t.name} className="rounded-2xl border border-bone-line bg-bone p-8">
                <figure>
                  <blockquote className="leading-relaxed text-muted-bone">“{t.quote}”</blockquote>
                  <figcaption className="mt-5 font-medium">{t.name}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------------------- visitar */}
      <section id="visitar" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="font-display text-4xl sm:text-5xl">Visite-nos</h2>
            <p className="mt-6 max-w-md leading-relaxed text-muted-bone">
              Um dos destinos gastronómicos mais apreciados no {restaurant.address.district},{" "}
              {restaurant.address.city}. Ideal para um jantar pós-trabalho, momentos
              românticos ou uma refeição memorável.
            </p>

            <dl className="mt-10 space-y-6">
              <div>
                <dt className="text-xs uppercase tracking-[0.25em] text-ember-ink">Morada</dt>
                <dd className="mt-2 text-lg">{restaurant.address.full}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.25em] text-ember-ink">Telefone</dt>
                <dd className="mt-2 text-lg">
                  <a href={`tel:${restaurant.phoneE164}`} className="hover:text-ember-ink">
                    {restaurant.phoneDisplay}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.25em] text-ember-ink">Horário</dt>
                <dd className="mt-2 space-y-1 text-lg">
                  {restaurant.hours.map((h) => (
                    <p key={h.label}>
                      <span className="text-muted-bone">{h.label}:</span> {h.value}
                    </p>
                  ))}
                </dd>
              </div>
            </dl>

            <a
              href={whatsappLink(reserveMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-10 inline-block rounded-full bg-ink px-8 py-3.5 font-medium text-bone transition-colors hover:bg-ember hover:text-ink"
            >
              Reservar no WhatsApp
            </a>
          </div>

          <div className="relative min-h-[22rem] overflow-hidden rounded-3xl">
            <Image
              src="/img/esplanada.jpg"
              alt={`Esplanada do ${restaurant.legalName}`}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>
    </>
  );
}
