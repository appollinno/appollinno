import Link from "next/link";
import Image from "next/image";
import { restaurant, whatsappLink, reserveMessage } from "@/data/restaurant";

export function SiteFooter() {
  return (
    <footer className="relative isolate overflow-hidden bg-ink text-bone">
      <Image
        src="/img/esplanada.jpg"
        alt=""
        aria-hidden
        fill
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-ink/85" />
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <p className="text-center font-script text-6xl leading-none">Mr.Faife</p>
        <p className="mx-auto mt-5 max-w-2xl text-center text-sm leading-relaxed text-muted-ink">
          Descubra o sublime e o delicioso no {restaurant.name}, em {restaurant.address.district},{" "}
          {restaurant.address.city}, onde o churrasco, os sabores moçambicanos e a gastronomia
          de excelência se encontram.
        </p>

        <div className="mt-14 grid gap-10 border-t border-ink-line pt-12 sm:grid-cols-3">
          <section>
            <h2 className="font-display text-xl">Para reservas</h2>
            <address className="mt-4 space-y-2 text-sm not-italic text-muted-ink">
              <p>{restaurant.address.full}</p>
              <p>
                <a href={`tel:${restaurant.phoneE164}`} className="hover:text-ember">
                  {restaurant.phoneDisplay}
                </a>
              </p>
              <p>
                <a
                  href={whatsappLink(reserveMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-ember hover:underline"
                >
                  Reservar no WhatsApp
                </a>
              </p>
            </address>
          </section>

          <section>
            <h2 className="font-display text-xl">Horário</h2>
            <dl className="mt-4 space-y-2 text-sm text-muted-ink">
              {restaurant.hours.map((h) => (
                <div key={h.label} className="flex justify-between gap-4 sm:block">
                  <dt className="sm:font-medium sm:text-bone/80">{h.label}</dt>
                  <dd>{h.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <h2 className="font-display text-xl">Redes sociais</h2>
            <ul className="mt-4 space-y-2 text-sm text-muted-ink">
              <li>
                <a href={restaurant.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-ember">
                  Instagram @{restaurant.instagram}
                </a>
              </li>
              <li>
                <a href={restaurant.tiktokUrl} target="_blank" rel="noopener noreferrer" className="hover:text-ember">
                  TikTok @{restaurant.instagram}
                </a>
              </li>
            </ul>
            <p className="mt-4 text-sm italic text-muted-ink">Marque-nos nas suas fotos!</p>
          </section>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-ink-line pt-6 text-xs text-muted-ink sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {restaurant.legalName}. Todos os direitos reservados.</p>
          <nav aria-label="Rodapé" className="flex gap-5">
            <Link href="/menu" className="hover:text-ember">Menu</Link>
            <Link href="/bar" className="hover:text-ember">Bar</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
