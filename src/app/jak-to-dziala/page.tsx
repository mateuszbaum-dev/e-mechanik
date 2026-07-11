import type { Metadata } from "next";
import {
  ArrowRight,
  CalendarCheck2,
  CarFront,
  CheckCircle2,
  ClipboardCheck,
  LocateFixed,
  Search,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { ButtonLink, SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "Jak działa E-Mechanik",
  description:
    "Dowiedz się, jak wyszukać serwis samochodu elektrycznego, porównać ofertę i bezpiecznie zarezerwować wolny termin online.",
  alternates: { canonical: "/jak-to-dziala" },
};

const steps = [
  {
    icon: Search,
    number: "01",
    title: "Określ, czego potrzebujesz",
    description:
      "Wpisz miasto lub kod pocztowy, wybierz markę samochodu, rodzaj usługi oraz dogodny termin. Możesz też jednorazowo udostępnić lokalizację przeglądarce.",
  },
  {
    icon: ClipboardCheck,
    number: "02",
    title: "Porównaj serwisy",
    description:
      "Sprawdź specjalizacje, obsługiwane marki, doświadczenie, orientacyjne koszty, czas usługi i najbliższe wolne terminy.",
  },
  {
    icon: CalendarCheck2,
    number: "03",
    title: "Zarezerwuj termin",
    description:
      "Wybierz usługę i godzinę, podaj dane kontaktowe oraz podstawowe informacje o pojeździe. Po zapisaniu otrzymasz numer rezerwacji.",
  },
];

const comparisonPoints = [
  "lokalizacja i odległość od Twojej pozycji",
  "specjalizacje oraz obsługiwane marki EV",
  "zakres usług i wymaganie wcześniejszej diagnostyki",
  "orientacyjny przedział cenowy i przewidywany czas",
  "najbliższe dostępne terminy w strefie Europe/Warsaw",
  "lata doświadczenia i udogodnienia serwisu",
];

const faq = [
  {
    question: "Czy udostępnienie lokalizacji jest obowiązkowe?",
    answer:
      "Nie. Możesz wyszukiwać po mieście lub kodzie pocztowym. Jeżeli wyrazisz zgodę na geolokalizację, współrzędne są używane w przeglądarce wyłącznie do obliczenia przybliżonej odległości.",
  },
  {
    question: "Czy rezerwacja jest od razu potwierdzona przez serwis?",
    answer:
      "Po wysłaniu formularza termin zostaje zajęty, a rezerwacja otrzymuje status „nowa”. Serwis lub operator może następnie zmienić status na „potwierdzona”, „zakończona” albo „anulowana”.",
  },
  {
    question: "Czy podane ceny są ostateczne?",
    answer:
      "Nie. W MVP przedziały cenowe mają charakter orientacyjny. Końcowy koszt może zależeć od diagnozy, wersji pojazdu, zakresu prac i dostępności części.",
  },
  {
    question: "Czy prezentowane opinie są prawdziwe?",
    answer:
      "W wersji demonstracyjnej nie publikujemy opinii ani ocen. Moduł pojawi się dopiero po wdrożeniu kont i mechanizmu weryfikacji klientów.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <header className="page-hero">
        <div className="container-shell py-14 sm:py-20">
          <p className="text-sm font-extrabold uppercase tracking-[.18em] text-forest/65">
            Prosta droga do serwisu EV
          </p>
          <h1 className="mt-3 max-w-4xl text-balance text-4xl font-extrabold tracking-[-.045em] sm:text-6xl">
            Od wyszukania serwisu do rezerwacji w kilku minutach
          </h1>
          <p className="mt-5 max-w-3xl text-pretty text-lg leading-8 text-muted">
            E-Mechanik porządkuje najważniejsze informacje o serwisach samochodów elektrycznych i pozwala wybrać wolny termin bez telefonicznej kolejki.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/mechanicy">
              Znajdź mechanika <ArrowRight className="ml-2" size={17} aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/dla-mechanikow" variant="secondary">
              Zgłoś swój serwis
            </ButtonLink>
          </div>
        </div>
      </header>

      <section className="container-shell py-16 sm:py-24" aria-labelledby="steps-heading">
        <div id="steps-heading">
          <SectionHeading
            eyebrow="Trzy kroki"
            title="Jak przebiega rezerwacja"
            description="Każdy etap pokazuje tylko informacje potrzebne do podjęcia decyzji i zapisania terminu."
            align="center"
          />
        </div>
        <ol className="mt-12 grid gap-6 lg:grid-cols-3">
          {steps.map((step) => (
            <li key={step.number} className="surface-card relative p-7">
              <div className="flex items-center justify-between">
                <span className="grid size-12 place-items-center rounded-2xl bg-mint text-forest">
                  <step.icon aria-hidden="true" />
                </span>
                <span className="text-4xl font-black text-forest/10" aria-hidden="true">
                  {step.number}
                </span>
              </div>
              <h2 className="mt-6 text-xl font-extrabold">{step.title}</h2>
              <p className="mt-3 leading-7 text-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-cloud py-16 sm:py-20" aria-labelledby="comparison-heading">
        <div className="container-shell grid items-center gap-10 lg:grid-cols-[.9fr_1.1fr]">
          <div>
            <SectionHeading
              eyebrow="Świadomy wybór"
              title="Informacje, które możesz porównać"
              description="Profile mają wspólną strukturę, dlatego łatwiej ocenić, który serwis odpowiada potrzebom Twojego samochodu."
            />
            <ButtonLink className="mt-7" href="/mechanicy" variant="secondary">
              Przejdź do wyszukiwarki
            </ButtonLink>
          </div>
          <ul className="surface-card grid gap-3 p-6 sm:grid-cols-2 sm:p-8">
            {comparisonPoints.map((point) => (
              <li key={point} className="flex gap-3 rounded-xl bg-cloud p-4 text-sm font-semibold leading-6 text-ink">
                <CheckCircle2 className="mt-0.5 shrink-0 text-forest" size={19} aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-shell py-16 sm:py-24" aria-labelledby="details-heading">
        <div id="details-heading">
          <SectionHeading
            eyebrow="Przejrzyste zasady"
            title="Co dzieje się za kulisami"
            description="MVP został zaprojektowany tak, aby ograniczyć zbędne kroki i chronić termin przed podwójną rezerwacją."
          />
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <article className="surface-card p-7">
            <LocateFixed className="text-forest" aria-hidden="true" />
            <h2 className="mt-5 text-xl font-extrabold">Odległość bez płatnej mapy</h2>
            <p className="mt-3 leading-7 text-muted">
              Za Twoją zgodą przeglądarka pobiera bieżącą pozycję, a aplikacja lokalnie oblicza odległość w linii prostej od serwisów. Możesz zawsze pozostać przy ręcznym wyborze miasta.
            </p>
          </article>
          <article className="surface-card p-7">
            <ShieldCheck className="text-forest" aria-hidden="true" />
            <h2 className="mt-5 text-xl font-extrabold">Jeden termin, jedna rezerwacja</h2>
            <p className="mt-3 leading-7 text-muted">
              Zapis wizyty i zajęcie terminu odbywają się razem. Jeżeli inna osoba była szybsza, aplikacja nie utworzy drugiej rezerwacji i poprosi o wybór innej godziny.
            </p>
          </article>
          <article className="surface-card p-7">
            <CarFront className="text-forest" aria-hidden="true" />
            <h2 className="mt-5 text-xl font-extrabold">Dane potrzebne serwisowi</h2>
            <p className="mt-3 leading-7 text-muted">
              Formularz zbiera dane kontaktowe, markę, model i rok produkcji pojazdu oraz krótki opis problemu. Numer rejestracyjny pozostaje opcjonalny.
            </p>
          </article>
          <article className="surface-card p-7">
            <Wrench className="text-forest" aria-hidden="true" />
            <h2 className="mt-5 text-xl font-extrabold">Serwis zarządza dostępnością</h2>
            <p className="mt-3 leading-7 text-muted">
              Uprawniony administrator może dodawać serwisy i wolne terminy, edytować profile oraz obsługiwać statusy rezerwacji bez zmiany kodu aplikacji.
            </p>
          </article>
        </div>
      </section>

      <section className="container-shell pb-16 sm:pb-24" aria-labelledby="demo-heading">
        <div className="rounded-[1.35rem] border border-amber-300 bg-amber-50 p-6 sm:p-8">
          <div className="flex gap-4">
            <ShieldCheck className="mt-1 shrink-0 text-amber-800" aria-hidden="true" />
            <div>
              <h2 id="demo-heading" className="text-xl font-extrabold text-amber-950">
                Ważna informacja o wersji demonstracyjnej
              </h2>
              <p className="mt-2 max-w-4xl leading-7 text-amber-950/80">
                Wszystkie serwisy i dane kontaktowe prezentowane w trybie demo są fikcyjne. Nie wysyłaj prawdziwych danych wrażliwych ani informacji o rzeczywistych usterkach, dopóki operator nie skonfiguruje produkcyjnej bazy danych i nie opublikuje zweryfikowanych profili.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cloud py-16 sm:py-20" aria-labelledby="faq-heading">
        <div className="container-shell max-w-4xl">
          <h2 id="faq-heading" className="text-3xl font-extrabold tracking-[-.035em] sm:text-4xl">
            Najczęstsze pytania
          </h2>
          <div className="mt-8 space-y-4">
            {faq.map((item) => (
              <details key={item.question} className="surface-card group p-5 open:shadow-lift">
                <summary className="cursor-pointer list-none pr-8 font-extrabold text-ink marker:content-none">
                  {item.question}
                </summary>
                <p className="mt-4 border-t border-forest/10 pt-4 leading-7 text-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="container-shell py-16 text-center sm:py-24" aria-labelledby="cta-heading">
        <CalendarCheck2 className="mx-auto text-forest" size={36} aria-hidden="true" />
        <h2 id="cta-heading" className="mx-auto mt-5 max-w-2xl text-balance text-3xl font-extrabold tracking-[-.035em] sm:text-4xl">
          Sprawdź dostępne serwisy i wybierz dogodny termin
        </h2>
        <p className="mx-auto mt-4 max-w-xl leading-7 text-muted">
          Wyszukiwarka działa bez zakładania konta i pozwala od razu zobaczyć dostępność.
        </p>
        <ButtonLink className="mt-7" href="/mechanicy">
          Rozpocznij wyszukiwanie <ArrowRight className="ml-2" size={17} aria-hidden="true" />
        </ButtonLink>
      </section>
    </>
  );
}
