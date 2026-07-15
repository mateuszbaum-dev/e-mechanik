import type { Metadata, Viewport } from "next";
import { CookieBanner } from "@/components/cookie-banner";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { absoluteUrl } from "@/lib/utils";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "E-Mechanik — electric vehicle service centers", template: "%s | E-Mechanik" },
  description: "Find an electric vehicle service center, compare expertise and book a convenient appointment online.",
  applicationName: "E-Mechanik",
  keywords: ["electric vehicle mechanic", "EV service center", "electric car repair", "mechanic booking"],
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: "E-Mechanik",
    title: "E-Mechanik — trusted EV servicing near you",
    description: "Compare electric vehicle service centers and book an appointment online.",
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
    inLanguage: "en-GB",
    potentialAction: {
      "@type": "SearchAction",
      target: `${absoluteUrl("/mechanics")}?location={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="fixed left-3 top-3 z-[100] -translate-y-24 rounded-xl bg-white px-4 py-3 font-bold text-forest shadow-lg focus:translate-y-0">Skip to content</a>
        <SiteHeader />
        <main id="main-content">{children}</main>
        <SiteFooter />
        <CookieBanner />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
