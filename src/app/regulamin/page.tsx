import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AlertTriangle, FileCheck2, Mail } from "lucide-react";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = {
  title: "Regulamin platformy",
  description:
    "Roboczy regulamin korzystania z E-Mechanik — wyszukiwania serwisów EV, rezerwacji terminów i zgłaszania serwisów.",
  alternates: { canonical: "/regulamin" },
  robots: { index: true, follow: true },
};

const contactEmail = process.env.CONTACT_EMAIL || "kontakt@e-mechanik.pl";

function TermsSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-forest/10 pt-8 first:border-0 first:pt-0">
      <h2 className="text-2xl font-extrabold tracking-[-.025em] text-ink">{title}</h2>
      <div className="mt-4 space-y-4 leading-7 text-muted">{children}</div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <>
      <header className="page-hero">
        <div className="container-shell py-14 sm:py-20">
          <p className="text-sm font-extrabold uppercase tracking-[.18em] text-forest/65">Informacje prawne</p>
          <h1 className="mt-3 text-balance text-4xl font-extrabold tracking-[-.045em] sm:text-5xl">
            Regulamin platformy E-Mechanik
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">
            Zasady wyszukiwania serwisów, korzystania z profili i rezerwowania terminów.
          </p>
          <p className="mt-3 text-sm font-semibold text-forest">Wersja robocza: 11 lipca 2026 r.</p>
        </div>
      </header>

      <div className="container-shell py-10 sm:py-14">
        <aside className="rounded-[1.35rem] border border-amber-300 bg-amber-50 p-6" role="note" aria-labelledby="terms-warning-title">
          <div className="flex gap-4">
            <AlertTriangle className="mt-1 shrink-0 text-amber-800" aria-hidden="true" />
            <div>
              <h2 id="terms-warning-title" className="font-extrabold text-amber-950">
                Regulamin roboczy — nie jest poradą prawną
              </h2>
              <p className="mt-2 leading-7 text-amber-950/80">
                Dokument opisuje założenia demonstracyjnego MVP. Przed rozpoczęciem świadczenia usług należy uzupełnić dane operatora, model umów i płatności, procedurę reklamacyjną oraz prawa konsumenta, a następnie zlecić całość do weryfikacji prawnikowi znającemu polskie prawo.
              </p>
            </div>
          </div>
        </aside>

        <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
          <nav className="surface-card h-fit p-5 lg:sticky lg:top-24" aria-label="Spis treści regulaminu">
            <p className="text-sm font-extrabold uppercase tracking-wider text-forest">Na tej stronie</p>
            <ol className="mt-4 space-y-2 text-sm leading-6 text-muted">
              <li><a className="hover:text-forest hover:underline" href="#postanowienia">1. Postanowienia ogólne</a></li>
              <li><a className="hover:text-forest hover:underline" href="#definicje">2. Definicje</a></li>
              <li><a className="hover:text-forest hover:underline" href="#wymagania">3. Wymagania techniczne</a></li>
              <li><a className="hover:text-forest hover:underline" href="#zasady">4. Zasady korzystania</a></li>
              <li><a className="hover:text-forest hover:underline" href="#rezerwacje">5. Rezerwacje</a></li>
              <li><a className="hover:text-forest hover:underline" href="#serwisy">6. Serwisy samochodowe</a></li>
              <li><a className="hover:text-forest hover:underline" href="#odpowiedzialnosc">7. Odpowiedzialność</a></li>
              <li><a className="hover:text-forest hover:underline" href="#reklamacje">8. Reklamacje</a></li>
              <li><a className="hover:text-forest hover:underline" href="#prawa">9. Dane i prawa autorskie</a></li>
              <li><a className="hover:text-forest hover:underline" href="#koncowe">10. Postanowienia końcowe</a></li>
            </ol>
          </nav>

          <article className="surface-card space-y-9 p-6 sm:p-9">
            <TermsSection id="postanowienia" title="1. Postanowienia ogólne">
              <p>
                Regulamin określa zasady korzystania z platformy internetowej E-Mechanik, obejmującej wyszukiwarkę serwisów samochodów elektrycznych, profile serwisów, dostępność terminów, formularze rezerwacji, kontaktu i zgłoszenia serwisu.
              </p>
              <p>
                Usługodawcą będzie operator E-Mechanik. Jego pełna nazwa, adres, dane rejestrowe i dane kontaktowe wymagają uzupełnienia przed uruchomieniem komercyjnym. Kontakt roboczy:{" "}
                <a className="font-bold text-forest underline" href={`mailto:${contactEmail}`}>{contactEmail}</a>.
              </p>
              <p>
                Obecna wersja jest demonstracyjnym MVP. Wszystkie publiczne profile serwisów, adresy, wolne terminy i dane kontaktowe są fikcyjne i służą wyłącznie do prezentacji działania aplikacji. Złożenie testowej rezerwacji nie prowadzi do wykonania rzeczywistej usługi naprawy.
              </p>
            </TermsSection>

            <TermsSection id="definicje" title="2. Definicje">
              <dl className="space-y-4">
                <div><dt className="font-extrabold text-ink">Platforma</dt><dd>E-Mechanik dostępny za pośrednictwem strony internetowej.</dd></div>
                <div><dt className="font-extrabold text-ink">Użytkownik</dt><dd>Osoba korzystająca z Platformy, w tym kierowca wyszukujący serwis lub składający rezerwację.</dd></div>
                <div><dt className="font-extrabold text-ink">Serwis</dt><dd>Warsztat lub przedsiębiorca prezentujący usługi dotyczące samochodów elektrycznych; w wersji demonstracyjnej — fikcyjny profil testowy.</dd></div>
                <div><dt className="font-extrabold text-ink">Rezerwacja</dt><dd>Zgłoszenie wyboru usługi i dostępnego terminu złożone za pomocą formularza Platformy.</dd></div>
                <div><dt className="font-extrabold text-ink">Konto administratora</dt><dd>Zabezpieczony dostęp przeznaczony wyłącznie dla operatora lub należycie upoważnionej osoby zarządzającej danymi Platformy.</dd></div>
              </dl>
            </TermsSection>

            <TermsSection id="wymagania" title="3. Wymagania techniczne i dostępność">
              <p>
                Do korzystania z Platformy potrzebne są urządzenie z dostępem do internetu, aktualna przeglądarka obsługująca JavaScript oraz aktywny adres e-mail lub numer telefonu, jeśli dana funkcja wymaga kontaktu.
              </p>
              <p>
                Udostępnienie lokalizacji jest opcjonalne. Użytkownik może odmówić i wskazać miasto albo kod pocztowy ręcznie. Działanie geolokalizacji zależy od urządzenia, przeglądarki i jakości sygnału, dlatego obliczona odległość ma charakter przybliżony i nie jest trasą przejazdu.
              </p>
              <p>
                Operator może prowadzić prace konserwacyjne lub czasowo ograniczyć dostęp w celu usunięcia awarii i ochrony bezpieczeństwa. W miarę możliwości planowane przerwy powinny być komunikowane z wyprzedzeniem.
              </p>
            </TermsSection>

            <TermsSection id="zasady" title="4. Zasady korzystania z Platformy">
              <p>Użytkownik zobowiązuje się korzystać z Platformy zgodnie z prawem, Regulaminem i dobrymi obyczajami. Zabronione jest w szczególności:</p>
              <ul className="list-disc space-y-2 pl-5 marker:text-forest">
                <li>podawanie danych innych osób bez odpowiedniej podstawy lub upoważnienia,</li>
                <li>przesyłanie treści bezprawnych, obraźliwych, wprowadzających w błąd albo naruszających prawa osób trzecich,</li>
                <li>automatyczne masowe wysyłanie formularzy, obchodzenie limitów i próby zakłócania działania aplikacji,</li>
                <li>uzyskiwanie nieuprawnionego dostępu do panelu administratora, danych lub infrastruktury,</li>
                <li>składanie fikcyjnych rezerwacji po uruchomieniu rzeczywistych profili serwisów.</li>
              </ul>
              <p>
                Użytkownik powinien podać dane prawdziwe i wystarczające do obsługi zgłoszenia oraz niezwłocznie poinformować Serwis, jeżeli nie może pojawić się w zarezerwowanym terminie.
              </p>
            </TermsSection>

            <TermsSection id="rezerwacje" title="5. Wyszukiwanie i rezerwacje">
              <ol className="list-decimal space-y-3 pl-5 marker:font-bold marker:text-forest">
                <li>Użytkownik wybiera Serwis, usługę oraz jeden z opublikowanych wolnych terminów.</li>
                <li>Użytkownik podaje wymagane dane kontaktowe i informacje o pojeździe, akceptuje wymagane oświadczenia i wysyła formularz.</li>
                <li>Po prawidłowym zapisie termin zostaje oznaczony jako zajęty, a Platforma wyświetla numer Rezerwacji i status „nowa”.</li>
                <li>Serwis lub operator może zmienić status na „potwierdzona”, „zakończona” albo „anulowana”. Sposób przekazywania potwierdzenia wymaga ustalenia przed startem produkcyjnym.</li>
              </ol>
              <p>
                W przypadku równoczesnej próby rezerwacji tego samego terminu system przyjmie tylko jeden zapis. Drugi Użytkownik otrzyma informację o niedostępności i powinien wybrać inną godzinę.
              </p>
              <p>
                Przedziały cenowe, czas diagnostyki, czas usługi i oczekiwanie na części są orientacyjne, chyba że Serwis wyraźnie wskaże inaczej. Nie stanowią gwarantowanej wyceny ani zapewnienia terminu zakończenia naprawy.
              </p>
              <p>
                Docelowy model powinien jednoznacznie określać, czy umowa o usługę warsztatową jest zawierana bezpośrednio między Użytkownikiem a Serwisem, a Platforma działa jako pośrednik techniczny. Zasady anulowania, odstąpienia, płatności i zwrotów muszą zostać uzupełnione przed aktywacją takich funkcji.
              </p>
            </TermsSection>

            <TermsSection id="serwisy" title="6. Zgłoszenia i obowiązki Serwisów">
              <p>
                Serwis może przesłać formularz zgłoszeniowy. Samo wysłanie formularza nie gwarantuje publikacji profilu ani zawarcia umowy. Operator może poprosić o dodatkowe dokumenty i informacje potrzebne do weryfikacji działalności, kompetencji, ubezpieczenia lub prawa do posługiwania się przekazanymi materiałami.
              </p>
              <p>Po uruchomieniu rzeczywistych profili Serwis powinien:</p>
              <ul className="list-disc space-y-2 pl-5 marker:text-forest">
                <li>utrzymywać aktualne dane kontaktowe, zakres usług, ceny orientacyjne i dostępność,</li>
                <li>posiadać wymagane prawem uprawnienia i prowadzić działalność zgodnie z przepisami,</li>
                <li>nie publikować treści naruszających prawa autorskie, znaki towarowe lub dobra osobiste,</li>
                <li>chronić dane Użytkowników otrzymane w związku z Rezerwacją i wykorzystywać je wyłącznie w odpowiednim celu,</li>
                <li>niezwłocznie zgłaszać błędy profilu i terminy, których nie może obsłużyć.</li>
              </ul>
              <p>Operator może odmówić publikacji, dezaktywować profil lub zablokować terminy w razie naruszeń, ryzyka dla Użytkowników albo utraty aktualności danych.</p>
            </TermsSection>

            <TermsSection id="odpowiedzialnosc" title="7. Odpowiedzialność i rola Platformy">
              <p>
                W wersji produkcyjnej Platforma ma ułatwiać znalezienie Serwisu i przekazanie Rezerwacji. O ile finalna umowa nie stanowi inaczej, operator nie wykonuje diagnostyki ani napraw, nie dobiera części i nie odpowiada za techniczny rezultat usługi świadczonej przez niezależny Serwis.
              </p>
              <p>
                Operator powinien dbać o poprawność mechanizmu rezerwacji, lecz nie może zagwarantować nieprzerwanej dostępności internetu, systemów zewnętrznych ani prawdziwości informacji przekazanych przez niezależne podmioty. Zauważone błędy można zgłaszać na adres kontaktowy.
              </p>
              <p>
                Żadne postanowienie Regulaminu nie ogranicza praw konsumenta ani odpowiedzialności, której zgodnie z bezwzględnie obowiązującymi przepisami nie można wyłączyć. Zakres odpowiedzialności operatora wymaga dopasowania do finalnego modelu biznesowego.
              </p>
            </TermsSection>

            <TermsSection id="reklamacje" title="8. Kontakt i reklamacje dotyczące Platformy">
              <p>
                Uwagi dotyczące działania Platformy można wysłać na adres {contactEmail} lub przez formularz kontaktowy. Zgłoszenie powinno zawierać dane umożliwiające odpowiedź, opis problemu, datę zdarzenia i — jeżeli dotyczy — numer Rezerwacji. Nie należy przesyłać hasła ani sekretów administracyjnych.
              </p>
              <p>
                Operator powinien potwierdzić przyjęcie zgłoszenia i odpowiedzieć w terminie wymaganym przez obowiązujące przepisy. Przed startem komercyjnym należy wskazać konkretny termin, adres do reklamacji oraz informacje o pozasądowych sposobach rozpatrywania sporów dostępnych konsumentom.
              </p>
              <p>Reklamacje dotyczące samej naprawy lub obsługi warsztatowej powinny być kierowane do Serwisu, który wykonał usługę, z zachowaniem praw Użytkownika wynikających z przepisów.</p>
            </TermsSection>

            <TermsSection id="prawa" title="9. Dane osobowe i prawa własności intelektualnej">
              <p>
                Zasady przetwarzania danych osobowych opisuje <a className="font-bold text-forest underline" href="/polityka-prywatnosci">Polityka prywatności</a>, a informacje o technologiach zapisu — <a className="font-bold text-forest underline" href="/cookies">Informacja o plikach cookies</a>.
              </p>
              <p>
                Nazwa E-Mechanik, autorskie elementy identyfikacji, układ interfejsu, teksty oraz kod podlegają ochronie na zasadach wynikających z prawa. Korzystanie z Platformy nie przenosi na Użytkownika praw do tych elementów.
              </p>
              <p>
                Osoba przesyłająca logo, zdjęcie lub opis Serwisu oświadcza, że może legalnie z nich korzystać i udzielić operatorowi zakresu uprawnień potrzebnego do publikacji. Warunki licencji należy doprecyzować w umowie z Serwisem.
              </p>
            </TermsSection>

            <TermsSection id="koncowe" title="10. Zmiany i postanowienia końcowe">
              <p>
                Regulamin może zostać zmieniony w związku z rozwojem funkcji, zmianą prawa lub potrzebą poprawy bezpieczeństwa. Użytkownicy powinni zostać poinformowani o istotnych zmianach z odpowiednim wyprzedzeniem, zgodnie z przepisami i charakterem świadczonej usługi.
              </p>
              <p>
                Prawem właściwym będzie prawo polskie, z zastrzeżeniem ochrony przyznanej konsumentowi przez bezwzględnie obowiązujące przepisy. Sposób rozstrzygania sporów i właściwość sądu wymagają finalnej redakcji prawnej.
              </p>
            </TermsSection>

            <div className="rounded-2xl bg-mint p-6">
              <FileCheck2 className="text-forest" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-extrabold text-ink">Pytania dotyczące zasad?</h2>
              <p className="mt-2 leading-7 text-muted">Skontaktuj się z operatorem demonstracyjnej platformy.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a className="inline-flex min-h-11 items-center rounded-xl bg-forest px-5 text-sm font-bold text-white hover:bg-ink" href={`mailto:${contactEmail}`}>
                  <Mail className="mr-2" size={17} aria-hidden="true" /> {contactEmail}
                </a>
                <ButtonLink href="/kontakt" variant="secondary">Formularz kontaktowy</ButtonLink>
              </div>
            </div>
          </article>
        </div>
      </div>
    </>
  );
}
