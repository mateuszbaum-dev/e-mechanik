import { ArrowRight, CalendarCheck2, Search, ShieldCheck, Sparkles, Wrench } from "lucide-react";
import { MechanicsExplorer } from "@/components/mechanics-explorer";
import { ButtonLink, SectionHeading } from "@/components/ui";
import { listMechanics } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const mechanics = await listMechanics();

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_80%_20%,#b6f36b_0,transparent_30%),radial-gradient(circle_at_15%_90%,#31b779_0,transparent_26%)]" />
        <div className="container-shell relative py-16 sm:py-24 lg:py-28">
          <div className="max-w-4xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-bold text-lime"><Sparkles size={16} aria-hidden="true" />Serwis EV bez zgadywania</p>
            <h1 className="text-balance text-4xl font-extrabold leading-[1.05] tracking-[-.05em] sm:text-6xl lg:text-7xl">Znajdź sprawdzony serwis samochodów elektrycznych w swojej okolicy</h1>
            <p className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-white/70 sm:text-xl">Porównaj specjalizacje, obsługiwane marki i wolne terminy. Wybierz serwis i umów wizytę online — prosto, czytelnie i bez telefonicznej kolejki.</p>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-white/75">
              <span className="flex items-center gap-2"><ShieldCheck className="text-lime" size={19} />Przejrzyste profile</span>
              <span className="flex items-center gap-2"><CalendarCheck2 className="text-lime" size={19} />Terminy online</span>
              <span className="flex items-center gap-2"><Wrench className="text-lime" size={19} />Specjalizacje EV</span>
            </div>
          </div>
        </div>
      </section>

      <div className="container-shell -mt-8 relative z-10">
        <MechanicsExplorer mechanics={mechanics} compact />
      </div>

      <section className="container-shell py-24" id="jak-to-dziala">
        <SectionHeading eyebrow="Prosta rezerwacja" title="Od problemu do terminu w trzech krokach" description="Zebraliśmy najważniejsze informacje w jednym miejscu, aby łatwiej podjąć decyzję i zarezerwować wizytę." align="center" />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            { icon: Search, number: "01", title: "Wyszukaj", text: "Podaj miasto, markę auta, potrzebną usługę i dogodny dzień." },
            { icon: ShieldCheck, number: "02", title: "Porównaj", text: "Sprawdź doświadczenie, specjalizacje, zakres usług i dostępność." },
            { icon: CalendarCheck2, number: "03", title: "Zarezerwuj", text: "Wybierz wolny termin, podaj dane auta i odbierz numer rezerwacji." },
          ].map((item) => <article key={item.number} className="surface-card p-7"><div className="flex items-center justify-between"><div className="grid size-12 place-items-center rounded-2xl bg-mint text-forest"><item.icon aria-hidden="true" /></div><span className="text-4xl font-black text-forest/10">{item.number}</span></div><h3 className="mt-6 text-xl font-extrabold">{item.title}</h3><p className="mt-2 leading-7 text-muted">{item.text}</p></article>)}
        </div>
        <div className="mt-9 text-center"><ButtonLink href="/jak-to-dziala" variant="secondary">Zobacz, jak działa platforma <ArrowRight className="ml-2" size={17} /></ButtonLink></div>
      </section>

      <section className="bg-cloud py-20">
        <div className="container-shell grid items-center gap-10 lg:grid-cols-[1fr_.8fr]">
          <SectionHeading eyebrow="Dla serwisów" title="Prowadzisz warsztat specjalizujący się w EV?" description="Dołącz do E-Mechanik, prezentuj realną dostępność i przyjmuj uporządkowane zgłoszenia od kierowców. Profil można później rozbudować o wyceny, opinie i Easy Chat." />
          <div className="surface-card p-7"><p className="text-lg font-extrabold">Zgłoś swój serwis do weryfikacji</p><p className="mt-2 leading-7 text-muted">Formularz zajmuje około 3 minut. W MVP zgłoszenie trafia bezpośrednio do bazy i panelu operatora.</p><ButtonLink className="mt-6" href="/dla-mechanikow">Dołącz do platformy <ArrowRight className="ml-2" size={17} /></ButtonLink></div>
        </div>
      </section>
    </>
  );
}
