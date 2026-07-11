import type { Metadata, Viewport } from "next";
import { CookieBanner } from "@/components/cookie-banner";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { absoluteUrl } from "@/lib/utils";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "E-Mechanik — serwisy samochodów elektrycznych", template: "%s | E-Mechanik" },
  description: "Znajdź serwis samochodów elektrycznych, porównaj specjalizacje i zarezerwuj dogodny termin online.",
  applicationName: "E-Mechanik",
  keywords: ["mechanik samochodów elektrycznych", "serwis EV", "naprawa auta elektrycznego", "rezerwacja mechanika"],
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    locale: "pl_PL",
    siteName: "E-Mechanik",
    title: "E-Mechanik — sprawdzony serwis EV bliżej Ciebie",
    description: "Porównaj serwisy samochodów elektrycznych i umów wizytę online.",
    url: absoluteUrl("/"),
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#123d2d" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "E-Mechanik",
    url: absoluteUrl("/"),
    inLanguage: "pl-PL",
    potentialAction: {
      "@type": "SearchAction",
      target: `${absoluteUrl("/mechanicy")}?miasto={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html lang="pl">
      <body>
        <a href="#main-content" className="fixed left-3 top-3 z-[100] -translate-y-24 rounded-xl bg-white px-4 py-3 font-bold text-forest shadow-lg focus:translate-y-0">Przejdź do treści</a>
        <SiteHeader />
        <main id="main-content">{children}</main>
        <SiteFooter />
        <CookieBanner />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
