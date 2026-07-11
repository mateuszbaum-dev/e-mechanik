import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin } from "lucide-react";

const contactEmail = process.env.CONTACT_EMAIL || "kontakt@e-mechanik.pl";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="container-shell grid gap-10 py-14 md:grid-cols-[1.3fr_.8fr_.8fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3" aria-label="E-Mechanik — strona główna">
            <Image src="/mark.svg" alt="" width={40} height={40} />
            <span className="text-xl font-extrabold">E-Mechanik</span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-6 text-white/65">
            Prostsza droga do sprawdzonego serwisu samochodów elektrycznych. Wszystkie firmy widoczne w wersji demo są fikcyjne.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-lime">Platforma</h2>
          <ul className="mt-4 space-y-3 text-sm text-white/75">
            <li><Link className="hover:text-white" href="/mechanicy">Znajdź mechanika</Link></li>
            <li><Link className="hover:text-white" href="/jak-to-dziala">Jak to działa</Link></li>
            <li><Link className="hover:text-white" href="/dla-mechanikow">Dołącz jako serwis</Link></li>
            <li><Link className="hover:text-white" href="/admin">Panel administracyjny</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-lime">Kontakt i informacje</h2>
          <ul className="mt-4 space-y-3 text-sm text-white/75">
            <li><a className="flex items-center gap-2 hover:text-white" href={`mailto:${contactEmail}`}><Mail size={16} aria-hidden="true" />{contactEmail}</a></li>
            <li className="flex items-center gap-2"><MapPin size={16} aria-hidden="true" />Polska</li>
            <li><Link className="hover:text-white" href="/polityka-prywatnosci">Polityka prywatności</Link></li>
            <li><Link className="hover:text-white" href="/regulamin">Regulamin</Link></li>
            <li><Link className="hover:text-white" href="/cookies">Pliki cookies</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col gap-2 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} E-Mechanik. Wersja demonstracyjna MVP.</p>
          <p>Terminy wyświetlane w strefie Europe/Warsaw.</p>
        </div>
      </div>
    </footer>
  );
}
