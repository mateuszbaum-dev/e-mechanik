import type { Metadata } from "next";
import { Mail, MapPin, MessageCircleQuestion } from "lucide-react";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = { title: "Contact", description: "Contact the E-Mechanik team.", alternates: { canonical: "/contact" } };

// Change CONTACT_EMAIL in the environment variables to update the address throughout the application.
const contactEmail = process.env.CONTACT_EMAIL || "kontakt@e-mechanik.pl";

export default function ContactPage() {
  return <><header className="page-hero"><div className="container-shell py-14"><p className="text-sm font-extrabold uppercase tracking-[.18em] text-forest/65">Contact</p><h1 className="mt-3 text-4xl font-extrabold tracking-[-.045em] sm:text-5xl">How can we help?</h1><p className="mt-4 max-w-2xl text-lg leading-8 text-muted">Contact us about the platform, a service center profile or a booking. The form saves messages directly to the database.</p></div></header><div className="container-shell grid gap-8 py-12 lg:grid-cols-[.7fr_1.3fr]"><aside className="space-y-5"><div className="surface-card p-6"><Mail className="text-forest" /><h2 className="mt-4 text-lg font-extrabold">Email</h2><a className="mt-1 block font-bold text-forest underline" href={`mailto:${contactEmail}`}>{contactEmail}</a><p className="mt-3 text-xs leading-5 text-muted">This is a placeholder address until CONTACT_EMAIL is configured.</p></div><div className="surface-card p-6"><MessageCircleQuestion className="text-forest" /><h2 className="mt-4 text-lg font-extrabold">Bookings</h2><p className="mt-2 text-sm leading-6 text-muted">Include your booking number if your message concerns an existing appointment.</p></div><div className="surface-card p-6"><MapPin className="text-forest" /><h2 className="mt-4 text-lg font-extrabold">Coverage</h2><p className="mt-2 text-sm leading-6 text-muted">The platform covers Poland nationwide. The demo does not have a customer service office.</p></div></aside><ContactForm /></div></>;
}
