import type { Metadata } from "next";
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { AccessCheck } from "@/components/intune/AccessCheck";
import { AmbientVideo } from "@/components/intune/AmbientVideo";
import { SummitReveal } from "@/components/intune/SummitReveal";
import styles from "@/components/intune/intune.module.css";
import { INTUNE_VIDEO_CREDITS } from "@/lib/data/intune-credits";
import { COMMUNITY_CHANNELS, COMMUNITY_NAME, LIFECYCLE, SUMMIT_URL } from "@/lib/data/intune";
import { cn } from "@/lib/utils";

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
    <div lang="pt-MZ" className={cn(styles.page, text.variable, display.variable)}>
      <header className={styles.header}>
        <a href="#main-content" className={styles.brand}>
          Azure User Group Mozambique
        </a>
        <nav aria-label="Principal" className={styles.nav}>
          <a href="#acesso">Experimentar</a>
          <a href="#percurso">Percurso</a>
          <a href="#summit">Summit</a>
        </nav>
      </header>

      <main id="main-content">
        <section className={styles.hero}>
          <AmbientVideo name="orbit" label="a Terra à noite, vista da Estação Espacial" priority />
          <div className={styles.heroShade} aria-hidden="true" />
          <div className={styles.heroCopy}>
            <h1 className={styles.heroTitle}>
              <span>
                <span>Cada dispositivo,</span>
              </span>{" "}
              <span>
                <span>visto da nuvem</span>
              </span>
            </h1>
            <p className={styles.heroText}>
              Somos a comunidade moçambicana que aprende Microsoft Intune em conjunto: como gerir
              telemóveis, portáteis e dados de trabalho a partir de um só lugar.
            </p>
            <div className={styles.actions}>
              <a href={SUMMIT_URL} className={styles.primary} target="_blank" rel="noreferrer noopener">
                Ver o Intune Summit
              </a>
              <a href="#acesso" className={styles.secondary}>
                Experimentar uma política
              </a>
            </div>
          </div>
        </section>

        <section id="acesso" className={styles.access}>
          <div className={styles.accessIntro}>
            <h2 className={styles.h2}>Este telemóvel pode abrir o e-mail da empresa?</h2>
            <p>
              Mude o estado do dispositivo e veja a decisão. É uma versão simplificada do que o
              Intune e o Acesso Condicional fazem em cada tentativa de acesso.
            </p>
          </div>
          <AccessCheck />
        </section>

        <section id="percurso" className={styles.path}>
          <div className={styles.pathMedia}>
            <AmbientVideo name="phones" label="inspeção de telemóveis numa linha de montagem" />
          </div>
          <div className={styles.pathCopy}>
            <h2 className={styles.h2}>Do primeiro arranque à última atualização</h2>
            <ol className={styles.steps}>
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

        <section id="summit" className={styles.summit}>
          <SummitReveal>
            <AmbientVideo name="city" label="trânsito de uma cidade em timelapse" />
            <div className={styles.summitShade} aria-hidden="true" />
          </SummitReveal>
          <div className={styles.summitCopy}>
            <h2 className={styles.summitTitle}>Intune Summit Mozambique</h2>
            <p>
              O evento da comunidade dedicado ao Intune. Online e gratuito, com sessões em português
              e em inglês sobre configuração, Windows Autopilot e gestão de aplicações.
            </p>
            <a href={SUMMIT_URL} className={styles.primary} target="_blank" rel="noreferrer noopener">
              Ver o Intune Summit
            </a>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div>
          <p className={styles.footerName}>{COMMUNITY_NAME}</p>
          {channels.length > 0 && (
            <ul className={styles.channels}>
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
          <h2 className={styles.creditsTitle}>Créditos dos vídeos</h2>
          <ul className={styles.credits}>
            {INTUNE_VIDEO_CREDITS.map((credit) => (
              <li key={credit.source}>
                <a href={credit.source} target="_blank" rel="noreferrer noopener">
                  {credit.title}
                </a>
                , {credit.author},{" "}
                {credit.licenseUrl ? (
                  <a href={credit.licenseUrl} target="_blank" rel="noreferrer noopener">
                    {credit.license}
                  </a>
                ) : (
                  credit.license
                )}
                . {credit.changes}
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </div>
  );
}
