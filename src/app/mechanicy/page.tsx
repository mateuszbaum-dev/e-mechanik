import type { Metadata } from "next";
import { MechanicsExplorer } from "@/components/mechanics-explorer";
import { listMechanics } from "@/lib/repository";

export const metadata: Metadata = {
  title: "Znajdź mechanika samochodów elektrycznych",
  description: "Wyszukaj serwis EV według miasta, marki, usługi, doświadczenia, dostępności i odległości.",
  alternates: { canonical: "/mechanicy" },
};
export const dynamic = "force-dynamic";

export default async function MechanicsPage() {
  const mechanics = await listMechanics();
  return (
    <>
      <header className="page-hero">
        <div className="container-shell py-14 sm:py-18">
          <p className="text-sm font-extrabold uppercase tracking-[.18em] text-forest/65">Wyszukiwarka E-Mechanik</p>
          <h1 className="mt-3 max-w-3xl text-balance text-4xl font-extrabold tracking-[-.045em] sm:text-5xl">Serwis EV dopasowany do Twojego samochodu</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">Filtruj po lokalizacji, specjalizacji, marce i wolnym terminie. Odległość obliczamy lokalnie po udzieleniu zgody przeglądarce.</p>
        </div>
      </header>
      <div className="container-shell py-10"><MechanicsExplorer mechanics={mechanics} /></div>
    </>
  );
}
