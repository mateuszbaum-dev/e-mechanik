import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AlertTriangle, Cookie, Settings2, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = {
  title: "Cookie notice",
  description: "Information about essential cookies used by the E-Mechanik demo platform.",
  alternates: { canonical: "/cookies" },
  robots: { index: true, follow: true },
};

function CookieSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section id={id} className="scroll-mt-28 border-t border-forest/10 pt-8 first:border-0 first:pt-0"><h2 className="text-2xl font-extrabold tracking-[-.025em] text-ink">{title}</h2><div className="mt-4 space-y-4 leading-7 text-muted">{children}</div></section>;
}

export default function CookiesPage() {
  return <>
    <header className="page-hero"><div className="container-shell py-14 sm:py-20"><p className="text-sm font-extrabold uppercase tracking-[.18em] text-forest/65">Technology transparency</p><h1 className="mt-3 text-balance text-4xl font-extrabold tracking-[-.045em] sm:text-5xl">Cookie notice</h1><p className="mt-4 max-w-3xl text-lg leading-8 text-muted">The current MVP only uses small files required for the cookie notice and secure admin session.</p><p className="mt-3 text-sm font-semibold text-forest">Draft version: 11 July 2026</p></div></header>
    <div className="container-shell py-10 sm:py-14">
      <aside className="rounded-[1.35rem] border border-amber-300 bg-amber-50 p-6" role="note"><div className="flex gap-4"><AlertTriangle className="mt-1 shrink-0 text-amber-800" /><div><h2 className="font-extrabold text-amber-950">Draft document — update before commercial launch</h2><p className="mt-2 leading-7 text-amber-950/80">This notice reflects the demo MVP and is not legal advice. Adding analytics, advertising, payments, chat or external tools requires a new cookie audit, an appropriate consent mechanism and legal review.</p></div></div></aside>
      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <nav className="surface-card h-fit p-5 lg:sticky lg:top-24" aria-label="Cookie notice contents"><p className="text-sm font-extrabold uppercase tracking-wider text-forest">On this page</p><ol className="mt-4 space-y-2 text-sm leading-6 text-muted"><li><a href="#what">1. What cookies are</a></li><li><a href="#used">2. Cookies we use</a></li><li><a href="#tracking">3. No tracking</a></li><li><a href="#manage">4. Managing cookies</a></li><li><a href="#external">5. External services</a></li></ol></nav>
        <article className="surface-card space-y-9 p-6 sm:p-9">
          <CookieSection id="what" title="1. What cookies are"><p>Cookies are short text records saved by a browser. They can support security, maintain sessions and remember choices or, with appropriate consent, enable analytics and marketing.</p><p>E-Mechanik currently uses first-party cookies only. They are not used for advertising, interest profiling or cross-site tracking.</p></CookieSection>
          <CookieSection id="used" title="2. Cookies used in the MVP"><div className="overflow-x-auto rounded-xl border border-forest/10"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-cloud text-ink"><tr><th className="p-4">Name</th><th className="p-4">Purpose</th><th className="p-4">Duration</th><th className="p-4">Access</th></tr></thead><tbody className="divide-y divide-forest/10"><tr><th className="p-4 font-mono text-xs">e_mechanik_cookie_notice</th><td className="p-4">Remembers that the notice was dismissed.</td><td className="p-4">12 months</td><td className="p-4">Browser and application</td></tr><tr><th className="p-4 font-mono text-xs">e_mechanik_admin</th><td className="p-4">Maintains a signed, secure admin session.</td><td className="p-4">Up to 8 hours or sign-out</td><td className="p-4">Server only; HttpOnly</td></tr></tbody></table></div><p>Both cookies are required for core operation or security. “Got it” acknowledges the notice; it is not consent to analytics or marketing, which are not enabled.</p></CookieSection>
          <CookieSection id="tracking" title="3. What we do not use"><div className="rounded-2xl bg-mint p-5"><div className="flex gap-3"><ShieldCheck className="mt-1 shrink-0 text-forest" /><ul className="list-disc space-y-2 pl-5"><li>advertising or remarketing cookies;</li><li>behavioral analytics cookies;</li><li>social-media tracking pixels;</li><li>cross-site tracking identifiers.</li></ul></div></div><p>Bookings, service center applications and contact messages are not stored in localStorage. In production, they must be stored in a properly secured database.</p></CookieSection>
          <CookieSection id="manage" title="4. Managing cookies"><p>Your browser settings let you view, delete or block cookies for a domain. Deleting the notice cookie will show the banner again. Blocking the admin cookie prevents the panel session from working but does not affect public search.</p><div className="flex gap-3 rounded-2xl border border-forest/10 p-5"><Settings2 className="mt-1 shrink-0 text-forest" /><p className="text-sm">Cookie settings apply to a specific browser and device.</p></div></CookieSection>
          <CookieSection id="external" title="5. External links and services"><p>A profile may link to an approximate location on OpenStreetMap. That external operator may apply its own technologies and privacy rules after you follow the link. Embedded maps, payments, analytics or chat will only be introduced after assessment and, where required, informed consent.</p><p>See the <a className="font-bold text-forest underline" href="/privacy-policy">privacy policy</a> for more information.</p></CookieSection>
          <div className="rounded-2xl bg-ink p-6 text-white"><Cookie className="text-lime" /><h2 className="mt-4 text-xl font-extrabold">Current status: essential cookies only</h2><p className="mt-2 text-white/70">Public search, profiles and forms do not require analytics or advertising consent.</p><ButtonLink className="mt-5" href="/mechanics" variant="secondary">Open search</ButtonLink></div>
        </article>
      </div>
    </div>
  </>;
}
