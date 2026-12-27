import type { Metadata } from "next";
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { AccessCheck } from "@/components/intune/AccessCheck";
import { AmbientVideo } from "@/components/intune/AmbientVideo";
import { SummitReveal } from "@/components/intune/SummitReveal";
import { INTUNE_VIDEO_CREDITS } from "@/lib/data/intune-credits";
import { COMMUNITY_CHANNELS, COMMUNITY_NAME, LIFECYCLE, SUMMIT_URL } from "@/lib/data/intune";
import { cn } from "@/lib/utils";
import "@/components/intune/intune.css";

const text = Sofia_Sans({ variable: "--font-az-text", subsets: ["latin", "latin-ext"] });
const display = Sofia_Sans_Extra_Condensed({
  variable: "--font-az-display",
  subsets: ["latin", "latin-ext"],
});

const title = `Microsoft Intune em Moçambique | ${COMMUNITY_NAME}`;
const description =
  "A comunidade moçambicana que aprende Microsoft Intune em conjunto: inscrição, conformidade, proteção de aplicações e atualizações.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ["Microsoft Intune", "Azure", "Moçambique", "Maputo", "Windows Autopilot", "MDM"],
  alternates: { canonical: "/intune" },
  openGraph: {
    title,
    description,
    url: "/intune",
    siteName: COMMUNITY_NAME,
    locale: "pt_MZ",
    type: "website",
    images: ["/videos/intune/orbit.jpg"],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/videos/intune/orbit.jpg"] },
};

export default function IntunePage() {
  const channels = COMMUNITY_CHANNELS.filter((channel) => channel.href);

  return (
    <div lang="pt-MZ" className={cn("az-page", text.variable, display.variable)}>
      <header className="az-header">
        <a href="#main-content" className="az-brand">
          Azure User Group Mozambique
        </a>
        <nav aria-label="Principal" className="az-nav">
          <a href="#acesso">Experimentar</a>
          <a href="#percurso">Percurso</a>
          <a href="#summit">Summit</a>
        </nav>
      </header>

      <main id="main-content">
        <section className="az-hero">
          <AmbientVideo name="orbit" label="nuvens sobre a Terra, vistas da Estação Espacial" mobile priority />
          <div className="az-heroShade" aria-hidden="true" />
          <div className="az-heroCopy">
            <h1 className="az-heroTitle">
              <span>
                <span>Cada dispositivo,</span>
              </span>{" "}
              <span>
                <span>visto da nuvem</span>
              </span>
            </h1>
            <p className="az-heroText">
              Somos a comunidade moçambicana que aprende Microsoft Intune em conjunto: como gerir
              telemóveis, portáteis e dados de trabalho a partir de um só lugar.
            </p>
            <div className="az-actions">
              <a href={SUMMIT_URL} className="az-primary" target="_blank" rel="noreferrer noopener">
                Ver o Intune Summit
              </a>
              <a href="#acesso" className="az-secondary">
                Experimentar uma política
              </a>
            </div>
          </div>
        </section>

        <section id="acesso" className="az-access">
          <div className="az-accessIntro">
            <h2 className="az-h2">
              Este telemóvel pode abrir o <span className="az-nowrap">e-mail</span> da empresa?
            </h2>
            <p>
              Mude o estado do dispositivo e veja a decisão. É uma versão simplificada do que o
              Intune e o Acesso Condicional fazem em cada tentativa de acesso.
            </p>
          </div>
          <AccessCheck />
        </section>

        <section id="percurso" className="az-path">
          <div className="az-pathMedia">
            <AmbientVideo name="servers" label="cabos e servidores num centro de dados" />
          </div>
          <div className="az-pathCopy">
            <h2 className="az-h2">Do primeiro arranque à última atualização</h2>
            <ol className="az-steps">
              {LIFECYCLE.map((step) => (
                <li key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                  <a href={step.href} target="_blank" rel="noreferrer noopener">
                    {step.linkLabel} no Microsoft Learn
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="summit" className="az-summit">
          <SummitReveal>
            <AmbientVideo name="night" label="luzes de África à noite, por satélite" />
            <div className="az-summitShade" aria-hidden="true" />
          </SummitReveal>
          <div className="az-summitCopy">
            <h2 className="az-summitTitle">Intune Summit Mozambique</h2>
            <p>
              O evento da comunidade dedicado ao Intune. Online e gratuito, com sessões em português
              e em inglês sobre configuração, Windows Autopilot e gestão de aplicações.
            </p>
            <a href={SUMMIT_URL} className="az-primary" target="_blank" rel="noreferrer noopener">
              Ver o Intune Summit
            </a>
          </div>
        </section>
      </main>

      <footer className="az-footer">
        <div>
          <p className="az-footerName">{COMMUNITY_NAME}</p>
          {channels.length > 0 && (
            <ul className="az-channels">
              {channels.map((channel) => (
                <li key={channel.label}>
                  <a href={channel.href} target="_blank" rel="noreferrer noopener">
                    {channel.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <p>Microsoft, Azure, Intune e Windows são marcas do grupo Microsoft.</p>
        </div>
        <div>
          <h2 className="az-creditsTitle">Créditos dos vídeos</h2>
          <ul className="az-credits">
            {INTUNE_VIDEO_CREDITS.map((credit) => (
              <li key={credit.source}>
                <a href={credit.source} target="_blank" rel="noreferrer noopener">
                  {credit.title}
                </a>
                , {credit.author}
              </li>
            ))}
          </ul>
          <p>
            Imagens do domínio público, cortadas, aceleradas ou abrandadas, e sem som. O seu uso não
            significa que a NASA apoie esta página.
          </p>
        </div>
      </footer>
    </div>
  );
}
