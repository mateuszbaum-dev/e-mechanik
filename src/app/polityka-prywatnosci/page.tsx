import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AlertTriangle, Mail, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = {
  title: "Polityka prywatności",
  description:
    "Robocza polityka prywatności E-Mechanik opisująca przetwarzanie danych w rezerwacjach, formularzach kontaktowych i zgłoszeniach serwisów.",
  alternates: { canonical: "/polityka-prywatnosci" },
  robots: { index: true, follow: true },
};

const contactEmail = process.env.CONTACT_EMAIL || "kontakt@e-mechanik.pl";

function PolicySection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-forest/10 pt-8 first:border-0 first:pt-0">
      <h2 className="text-2xl font-extrabold tracking-[-.025em] text-ink">{title}</h2>
      <div className="mt-4 space-y-4 leading-7 text-muted">{children}</div>
    </section>
  );
}

export default function PrivacyPolicyPage() {
  return (
    <>
      <header className="page-hero">
        <div className="container-shell py-14 sm:py-20">
          <p className="text-sm font-extrabold uppercase tracking-[.18em] text-forest/65">Informacje prawne</p>
          <h1 className="mt-3 text-balance text-4xl font-extrabold tracking-[-.045em] sm:text-5xl">
            Polityka prywatności
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">
            Informacja o danych przetwarzanych podczas korzystania z platformy E-Mechanik.
          </p>
          <p className="mt-3 text-sm font-semibold text-forest">Wersja robocza: 11 lipca 2026 r.</p>
        </div>
      </header>

      <div className="container-shell py-10 sm:py-14">
        <aside className="rounded-[1.35rem] border border-amber-300 bg-amber-50 p-6" role="note" aria-labelledby="privacy-warning-title">
          <div className="flex gap-4">
            <AlertTriangle className="mt-1 shrink-0 text-amber-800" aria-hidden="true" />
            <div>
              <h2 id="privacy-warning-title" className="font-extrabold text-amber-950">
                Dokument roboczy — wymaga weryfikacji prawnej
              </h2>
              <p className="mt-2 leading-7 text-amber-950/80">
                Ten tekst przygotowano dla demonstracyjnego MVP i nie stanowi porady prawnej. Przed uruchomieniem komercyjnym należy uzupełnić dane operatora, potwierdzić podstawy prawne i okresy przechowywania oraz zlecić weryfikację osobie znającej polskie prawo i RODO.
              </p>
            </div>
          </div>
        </aside>

        <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
          <nav className="surface-card h-fit p-5 lg:sticky lg:top-24" aria-label="Spis treści polityki prywatności">
            <p className="text-sm font-extrabold uppercase tracking-wider text-forest">Na tej stronie</p>
            <ol className="mt-4 space-y-2 text-sm leading-6 text-muted">
              <li><a className="hover:text-forest hover:underline" href="#zakres">1. Zakres dokumentu</a></li>
              <li><a className="hover:text-forest hover:underline" href="#administrator">2. Administrator i kontakt</a></li>
              <li><a className="hover:text-forest hover:underline" href="#dane">3. Dane, cele i podstawy</a></li>
              <li><a className="hover:text-forest hover:underline" href="#lokalizacja">4. Lokalizacja użytkownika</a></li>
              <li><a className="hover:text-forest hover:underline" href="#odbiorcy">5. Odbiorcy danych</a></li>
              <li><a className="hover:text-forest hover:underline" href="#retencja">6. Okres przechowywania</a></li>
              <li><a className="hover:text-forest hover:underline" href="#prawa">7. Twoje prawa</a></li>
              <li><a className="hover:text-forest hover:underline" href="#bezpieczenstwo">8. Bezpieczeństwo</a></li>
              <li><a className="hover:text-forest hover:underline" href="#zmiany">9. Zmiany dokumentu</a></li>
            </ol>
          </nav>

          <article className="surface-card space-y-9 p-6 sm:p-9">
            <PolicySection id="zakres" title="1. Zakres dokumentu">
              <p>
                Polityka dotyczy serwisu E-Mechanik, w tym wyszukiwarki serwisów, rezerwacji wizyt, formularza kontaktowego, zgłoszeń serwisów oraz zabezpieczonego panelu administracyjnego.
              </p>
              <p>
                Wszystkie profile serwisów dostępne w publicznej wersji demonstracyjnej są fikcyjne. Do testów nie należy używać danych wrażliwych, tajemnic przedsiębiorstwa ani szczegółów dotyczących rzeczywistych szkód lub zdarzeń drogowych.
              </p>
            </PolicySection>

            <PolicySection id="administrator" title="2. Administrator danych i kontakt">
              <p>
                Administratorem danych będzie operator platformy E-Mechanik. Pełna nazwa, forma prawna, adres i dane rejestrowe operatora muszą zostać uzupełnione przed rozpoczęciem przyjmowania rzeczywistych rezerwacji.
              </p>
              <p>
                Pytania dotyczące prywatności można kierować na adres:{" "}
                <a className="font-bold text-forest underline" href={`mailto:${contactEmail}`}>
                  {contactEmail}
                </a>.
              </p>
            </PolicySection>

            <PolicySection id="dane" title="3. Jakie dane przetwarzamy, w jakim celu i na jakiej podstawie">
              <div className="overflow-x-auto rounded-xl border border-forest/10">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <caption className="sr-only">Kategorie danych, cele przetwarzania i proponowane podstawy prawne</caption>
                  <thead className="bg-cloud text-ink">
                    <tr>
                      <th className="p-4 font-extrabold" scope="col">Proces</th>
                      <th className="p-4 font-extrabold" scope="col">Zakres danych</th>
                      <th className="p-4 font-extrabold" scope="col">Cel i proponowana podstawa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-forest/10 align-top">
                    <tr>
                      <th className="p-4 font-bold text-ink" scope="row">Rezerwacja</th>
                      <td className="p-4">Imię i nazwisko, e-mail, telefon, dane pojazdu, wybrana usługa i termin, opis problemu oraz opcjonalny numer rejestracyjny.</td>
                      <td className="p-4">Obsługa rezerwacji i kontakt w jej sprawie; co do zasady działania na żądanie użytkownika przed zawarciem umowy lub wykonanie umowy — art. 6 ust. 1 lit. b RODO.</td>
                    </tr>
                    <tr>
                      <th className="p-4 font-bold text-ink" scope="row">Kontakt</th>
                      <td className="p-4">Imię, adres e-mail, temat i treść wiadomości.</td>
                      <td className="p-4">Udzielenie odpowiedzi oraz ochrona przed nadużyciami; prawnie uzasadniony interes operatora — art. 6 ust. 1 lit. f RODO.</td>
                    </tr>
                    <tr>
                      <th className="p-4 font-bold text-ink" scope="row">Zgłoszenie serwisu</th>
                      <td className="p-4">Nazwa serwisu, osoba kontaktowa, e-mail, telefon, miasto, specjalizacje, doświadczenie i wiadomość.</td>
                      <td className="p-4">Ocena zgłoszenia i przygotowanie współpracy; działania przed zawarciem umowy — art. 6 ust. 1 lit. b RODO.</td>
                    </tr>
                    <tr>
                      <th className="p-4 font-bold text-ink" scope="row">Bezpieczeństwo</th>
                      <td className="p-4">Podstawowe dane techniczne żądań, znaczniki czasu i informacje potrzebne do ograniczania nadużyć.</td>
                      <td className="p-4">Ochrona aplikacji, użytkowników i dochodzenie roszczeń; prawnie uzasadniony interes — art. 6 ust. 1 lit. f RODO.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-sm">
                Wskazane podstawy są roboczym założeniem projektowym. Operator powinien potwierdzić je z prawnikiem po ustaleniu finalnego modelu usługi, roli serwisów i treści umów.
              </p>
              <p>
                Pola oznaczone jako wymagane są potrzebne do obsługi danego formularza. Podanie pozostałych danych jest dobrowolne. Aplikacja nie wymaga podawania szczególnych kategorii danych osobowych, takich jak informacje o zdrowiu.
              </p>
            </PolicySection>

            <PolicySection id="lokalizacja" title="4. Lokalizacja użytkownika">
              <p>
                Geolokalizacja jest opcjonalna i wymaga zgody udzielonej bezpośrednio w przeglądarce. W obecnym MVP współrzędne służą do obliczenia przybliżonej odległości od serwisów po stronie urządzenia i nie są zapisywane z rezerwacją ani wysyłane do bazy danych przez aplikację.
              </p>
              <p>
                Odmowa dostępu nie ogranicza podstawowych funkcji — lokalizację można wskazać ręcznie, wpisując miasto lub kod pocztowy. Informacje o niezbędnych plikach cookies znajdują się na osobnej stronie.
              </p>
            </PolicySection>

            <PolicySection id="odbiorcy" title="5. Odbiorcy danych i przekazywanie poza EOG">
              <p>
                Dane mogą być udostępniane wybranemu serwisowi w zakresie potrzebnym do obsługi rezerwacji oraz podmiotom wspierającym operatora, w szczególności dostawcom hostingu, bazy danych, poczty, bezpieczeństwa i obsługi technicznej — wyłącznie na podstawie odpowiednich umów i upoważnień.
              </p>
              <p>
                Docelowa architektura zakłada wykorzystanie Vercel do hostingu aplikacji i Supabase do przechowywania danych. Przed startem produkcyjnym operator powinien wybrać regiony przetwarzania, zawrzeć wymagane umowy powierzenia oraz ocenić ewentualne transfery danych poza Europejski Obszar Gospodarczy i stosowane zabezpieczenia.
              </p>
              <p>Nie sprzedajemy danych osobowych ani nie wykorzystujemy ich w MVP do reklamy behawioralnej.</p>
            </PolicySection>

            <PolicySection id="retencja" title="6. Jak długo przechowujemy dane">
              <ul className="list-disc space-y-2 pl-5 marker:text-forest">
                <li>dane rezerwacji — przez czas obsługi wizyty, a później przez okres niezbędny do rozliczeń i obrony przed roszczeniami,</li>
                <li>wiadomości kontaktowe — do zakończenia korespondencji i przez krótki okres potrzebny do wykazania jej przebiegu,</li>
                <li>zgłoszenia serwisów — do zakończenia procesu weryfikacji lub rozmów o współpracy,</li>
                <li>dane techniczne i zabezpieczające — przez okres proporcjonalny do ryzyka i celu ochrony aplikacji.</li>
              </ul>
              <p>
                Konkretne terminy retencji należy zatwierdzić i wpisać przed uruchomieniem komercyjnym. Dane mogą być przechowywane dłużej, jeżeli wymagają tego przepisy lub jest to konieczne do ustalenia, dochodzenia albo obrony roszczeń.
              </p>
            </PolicySection>

            <PolicySection id="prawa" title="7. Twoje prawa">
              <p>W granicach wynikających z RODO możesz żądać:</p>
              <ul className="list-disc space-y-2 pl-5 marker:text-forest">
                <li>dostępu do danych i otrzymania ich kopii,</li>
                <li>sprostowania, usunięcia lub ograniczenia przetwarzania,</li>
                <li>przeniesienia danych, gdy spełnione są warunki ustawowe,</li>
                <li>wniesienia sprzeciwu wobec przetwarzania opartego na prawnie uzasadnionym interesie,</li>
                <li>wycofania zgody w dowolnym momencie, jeżeli dane są przetwarzane na jej podstawie.</li>
              </ul>
              <p>
                Żądanie możesz wysłać na adres {contactEmail}. Masz także prawo złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych. Przed realizacją wniosku możemy poprosić o informacje pozwalające bezpiecznie potwierdzić tożsamość.
              </p>
              <p>
                W MVP nie podejmujemy wobec użytkowników decyzji wywołujących skutki prawne wyłącznie w sposób zautomatyzowany i nie prowadzimy profilowania marketingowego.
              </p>
            </PolicySection>

            <PolicySection id="bezpieczenstwo" title="8. Bezpieczeństwo danych">
              <p>
                Aplikacja stosuje walidację danych, ograniczanie częstotliwości żądań, rozdzielenie uprawnień publicznych i administracyjnych, zabezpieczoną sesję panelu oraz polityki dostępu do bazy danych. Sekrety administracyjne nie są udostępniane w kodzie przeglądarki.
              </p>
              <p>
                Żaden system nie gwarantuje całkowitego bezpieczeństwa. Operator powinien przed startem wdrożyć procedury nadawania dostępów, wykonywania kopii zapasowych, obsługi incydentów i okresowych przeglądów zabezpieczeń.
              </p>
            </PolicySection>

            <PolicySection id="zmiany" title="9. Zmiany polityki">
              <p>
                Dokument może być aktualizowany wraz z rozwojem platformy, w szczególności po dodaniu kont użytkowników, płatności, powiadomień e-mail, opinii lub Easy Chat. Data aktualizacji będzie wskazana na początku strony, a istotne zmiany zostaną zakomunikowane w odpowiedni sposób.
              </p>
            </PolicySection>

            <div className="rounded-2xl bg-mint p-6">
              <ShieldCheck className="text-forest" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-extrabold text-ink">Masz pytanie o swoje dane?</h2>
              <p className="mt-2 leading-7 text-muted">Napisz do operatora lub skorzystaj z formularza kontaktowego.</p>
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
