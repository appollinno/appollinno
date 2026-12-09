import type { Metadata, Viewport } from "next";
import { Playfair_Display, Outfit, Mrs_Saint_Delafield } from "next/font/google";
import { restaurant } from "@/data/restaurant";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const script = Mrs_Saint_Delafield({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script",
  display: "swap",
});

const SITE = "https://restaurantemrfaife.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: `${restaurant.name} — ${restaurant.tagline} | Fomento, Matola`,
    template: `%s | ${restaurant.name}`,
  },
  description: restaurant.description,
  keywords: [
    "restaurante Matola", "churrasco Matola", "Mr Faife", "grill Fomento",
    "restaurante Moçambique", "mariscos Matola", "pizza Matola", "bar Matola",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_MZ",
    url: SITE,
    siteName: restaurant.name,
    title: `${restaurant.name} — ${restaurant.tagline}`,
    description: restaurant.description,
    // JPEG, not WebP: WhatsApp is how this restaurant's customers share links,
    // and its link previews are unreliable with WebP.
    images: [{ url: "/img/og.jpg", width: 1200, height: 630, alt: `Fachada do ${restaurant.legalName}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${restaurant.name} — ${restaurant.tagline}`,
    description: restaurant.description,
    images: ["/img/og.jpg"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0f1015",
};

/** schema.org Restaurant — this is what earns the rich result in Google. */
function StructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: restaurant.legalName,
    description: restaurant.description,
    url: SITE,
    telephone: restaurant.phoneE164,
    servesCuisine: [...restaurant.servesCuisine],
    priceRange: restaurant.priceRange,
    currenciesAccepted: restaurant.currency,
    image: [`${SITE}/img/og.jpg`],
    address: {
      "@type": "PostalAddress",
      streetAddress: restaurant.address.street,
      addressLocality: restaurant.address.city,
      addressRegion: restaurant.address.region,
      addressCountry: restaurant.address.country,
    },
    sameAs: [restaurant.instagramUrl, restaurant.tiktokUrl],
    hasMenu: `${SITE}/menu`,
    acceptsReservations: "True",
    openingHoursSpecification: restaurant.openingHoursSpec.map((s) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: s.days,
      opens: s.opens,
      closes: s.closes,
    })),
  };
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-MZ" className={`${playfair.variable} ${outfit.variable} ${script.variable}`}>
      <body className="bg-grain antialiased">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:text-bone"
        >
          Saltar para o conteúdo
        </a>
        <SiteHeader />
        <main id="conteudo">{children}</main>
        <SiteFooter />
        <StructuredData />
      </body>
    </html>
  );
}
