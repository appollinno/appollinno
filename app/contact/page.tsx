import type { Metadata } from "next";
import { InstagramIcon, FacebookIcon, YoutubeIcon } from "@/components/icons/SocialIcons";
import { PageHeader } from "@/components/ui/PageHeader";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Appollo Coffee Shop — support, wholesale, and press.",
};

const SOCIAL = [
  { href: "https://instagram.com", label: "Instagram", Icon: InstagramIcon },
  { href: "https://facebook.com", label: "Facebook", Icon: FacebookIcon },
  { href: "https://youtube.com", label: "YouTube", Icon: YoutubeIcon },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 pb-28 pt-28 md:px-8 md:pt-36">
      <PageHeader
        title="We'd Love to Hear From You"
        intro="Questions about an order, wholesale inquiries, or just want to talk coffee — reach out below."
      />

      <div className="grid gap-16 pt-12 md:grid-cols-12 md:gap-14 md:pt-16">
        <div className="md:col-span-5">
          <h2 className="font-display text-3xl tracking-tight-display">Business Information</h2>
          <dl className="mt-6 border-t border-border">
            <Row term="Visit">
              Appollo Coffee Shop Roastery
              <br />
              Avenida 24 de Julho, Maputo, Mozambique
              <a
                href="https://www.openstreetmap.org/search?query=Avenida%2024%20de%20Julho%2C%20Maputo%2C%20Mozambique"
                target="_blank"
                rel="noreferrer noopener"
                className="mt-2 block font-semibold underline underline-offset-4"
              >
                Get directions
              </a>
            </Row>
            <Row term="Hours">
              Monday – Saturday, 7:00 – 18:00
              <br />
              Sunday, 8:00 – 14:00
            </Row>
            <Row term="Email">
              <a href="mailto:hello@appollo.coffee" className="underline underline-offset-4">
                hello@appollo.coffee
              </a>
            </Row>
            <Row term="Phone">
              <a href="tel:+258840000000" className="data-figures underline underline-offset-4">
                +258 84 000 0000
              </a>
            </Row>
            <Row term="Follow">
              <span className="-my-2.5 -ml-3 flex">
                {SOCIAL.map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={label}
                    className="flex h-11 w-11 items-center justify-center text-foreground-muted hover:text-foreground"
                  >
                    <Icon size={20} />
                  </a>
                ))}
              </span>
            </Row>
          </dl>
        </div>

        <div className="self-start bg-surface p-6 md:col-span-7 md:p-12">
          <h2 className="font-display text-3xl tracking-tight-display">Send a Message</h2>
          <div className="mt-8">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[5rem_1fr] gap-4 border-b border-border py-5">
      <dt className="text-foreground-muted">{term}</dt>
      <dd className="leading-relaxed">{children}</dd>
    </div>
  );
}
