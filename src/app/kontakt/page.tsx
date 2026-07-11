import type { Metadata } from "next";
import { Mail, MapPin, MessageCircleQuestion } from "lucide-react";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = { title: "Kontakt", description: "Skontaktuj się z zespołem E-Mechanik.", alternates: { canonical: "/kontakt" } };

// Zmień CONTACT_EMAIL w zmiennych środowiskowych, aby zaktualizować adres w całej aplikacji.
const contactEmail = process.env.CONTACT_EMAIL || "kontakt@e-mechanik.pl";

export default function ContactPage() {
  return <><header className="page-hero"><div className="container-shell py-14"><p className="text-sm font-extrabold uppercase tracking-[.18em] text-forest/65">Kontakt</p><h1 className="mt-3 text-4xl font-extrabold tracking-[-.045em] sm:text-5xl">Jak możemy pomóc?</h1><p className="mt-4 max-w-2xl text-lg leading-8 text-muted">Napisz w sprawie działania platformy, profilu serwisu albo rezerwacji. Formularz zapisuje wiadomość bezpośrednio w bazie.</p></div></header><div className="container-shell grid gap-8 py-12 lg:grid-cols-[.7fr_1.3fr]"><aside className="space-y-5"><div className="surface-card p-6"><Mail className="text-forest" /><h2 className="mt-4 text-lg font-extrabold">E-mail</h2><a className="mt-1 block font-bold text-forest underline" href={`mailto:${contactEmail}`}>{contactEmail}</a><p className="mt-3 text-xs leading-5 text-muted">To adres zastępczy do czasu ustawienia zmiennej CONTACT_EMAIL.</p></div><div className="surface-card p-6"><MessageCircleQuestion className="text-forest" /><h2 className="mt-4 text-lg font-extrabold">Rezerwacje</h2><p className="mt-2 text-sm leading-6 text-muted">Podaj numer rezerwacji, jeśli Twoja wiadomość dotyczy istniejącej wizyty.</p></div><div className="surface-card p-6"><MapPin className="text-forest" /><h2 className="mt-4 text-lg font-extrabold">Obszar działania</h2><p className="mt-2 text-sm leading-6 text-muted">Platforma ogólnopolska. Wersja demonstracyjna nie posiada biura obsługi klienta.</p></div></aside><ContactForm /></div></>;
}
