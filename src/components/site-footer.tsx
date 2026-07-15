import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin } from "lucide-react";

const contactEmail = process.env.CONTACT_EMAIL || "kontakt@e-mechanik.pl";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="container-shell grid gap-10 py-14 md:grid-cols-[1.3fr_.8fr_.8fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3" aria-label="E-Mechanik — home page">
            <Image src="/mark.svg" alt="" width={40} height={40} />
            <span className="text-xl font-extrabold">E-Mechanik</span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-6 text-white/65">
            A simpler way to find a trusted electric vehicle service center. Every business shown in the demo is fictional.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-lime">Platforma</h2>
          <ul className="mt-4 space-y-3 text-sm text-white/75">
            <li><Link className="hover:text-white" href="/mechanics">Find a mechanic</Link></li>
            <li><Link className="hover:text-white" href="/how-it-works">How it works</Link></li>
            <li><Link className="hover:text-white" href="/for-mechanics">Join as a service center</Link></li>
            <li><Link className="hover:text-white" href="/admin">Admin panel</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-lime">Contact and information</h2>
          <ul className="mt-4 space-y-3 text-sm text-white/75">
            <li><a className="flex items-center gap-2 hover:text-white" href={`mailto:${contactEmail}`}><Mail size={16} aria-hidden="true" />{contactEmail}</a></li>
            <li className="flex items-center gap-2"><MapPin size={16} aria-hidden="true" />Poland</li>
            <li><Link className="hover:text-white" href="/privacy-policy">Privacy policy</Link></li>
            <li><Link className="hover:text-white" href="/terms">Terms of service</Link></li>
            <li><Link className="hover:text-white" href="/cookies">Cookies</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col gap-2 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} E-Mechanik. MVP demo.</p>
          <p>Appointment times are displayed in the Europe/Warsaw time zone.</p>
        </div>
      </div>
    </footer>
  );
}
