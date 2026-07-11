import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AlertTriangle, Cookie, Settings2, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = {
  title: "Informacja o plikach cookies",
  description:
    "Informacja o niezbędnych plikach cookies używanych przez demonstracyjną platformę E-Mechanik.",
  alternates: { canonical: "/cookies" },
  robots: { index: true, follow: true },
};

function CookieSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-forest/10 pt-8 first:border-0 first:pt-0">
      <h2 className="text-2xl font-extrabold tracking-[-.025em] text-ink">{title}</h2>
      <div className="mt-4 space-y-4 leading-7 text-muted">{children}</div>
    </section>
  );
}

export default function CookiesPage() {
  return (
    <>
      <header className="page-hero">
        <div className="container-shell py-14 sm:py-20">
          <p className="text-sm font-extrabold uppercase tracking-[.18em] text-forest/65">Przejrzystość technologii</p>
          <h1 className="mt-3 text-balance text-4xl font-extrabold tracking-[-.045em] sm:text-5xl">
            Informacja o plikach cookies
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">
            W obecnym MVP używamy wyłącznie niewielkich plików potrzebnych do działania informacji o cookies i zabezpieczonej sesji administratora.
          </p>
          <p className="mt-3 text-sm font-semibold text-forest">Wersja robocza: 11 lipca 2026 r.</p>
        </div>
      </header>

      <div className="container-shell py-10 sm:py-14">
        <aside className="rounded-[1.35rem] border border-amber-300 bg-amber-50 p-6" role="note" aria-labelledby="cookies-warning-title">
          <div className="flex gap-4">
            <AlertTriangle className="mt-1 shrink-0 text-amber-800" aria-hidden="true" />
            <div>
              <h2 id="cookies-warning-title" className="font-extrabold text-amber-950">
                Dokument roboczy — wymaga aktualizacji przed startem komercyjnym
              </h2>
              <p className="mt-2 leading-7 text-amber-950/80">
                Informacja odzwierciedla aktualny zakres demonstracyjnego MVP i nie stanowi porady prawnej. Po dodaniu analityki, reklam, płatności, czatu lub narzędzi zewnętrznych należy ponownie przeprowadzić audyt cookies, wdrożyć odpowiedni mechanizm zgód i zlecić weryfikację prawnikowi.
              </p>
            </div>
          </div>
        </aside>

        <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
          <nav className="surface-card h-fit p-5 lg:sticky lg:top-24" aria-label="Spis treści informacji o cookies">
            <p className="text-sm font-extrabold uppercase tracking-wider text-forest">Na tej stronie</p>
            <ol className="mt-4 space-y-2 text-sm leading-6 text-muted">
              <li><a className="hover:text-forest hover:underline" href="#czym-sa">1. Czym są cookies</a></li>
              <li><a className="hover:text-forest hover:underline" href="#uzywane">2. Używane pliki</a></li>
              <li><a className="hover:text-forest hover:underline" href="#brak-sledzenia">3. Brak śledzenia</a></li>
              <li><a className="hover:text-forest hover:underline" href="#zarzadzanie">4. Zarządzanie cookies</a></li>
              <li><a className="hover:text-forest hover:underline" href="#zewnetrzne">5. Serwisy zewnętrzne</a></li>
              <li><a className="hover:text-forest hover:underline" href="#zmiany">6. Zmiany dokumentu</a></li>
            </ol>
          </nav>

          <article className="surface-card space-y-9 p-6 sm:p-9">
            <CookieSection id="czym-sa" title="1. Czym są pliki cookies">
              <p>
                Cookies to krótkie informacje tekstowe zapisywane przez przeglądarkę podczas odwiedzania strony. Mogą wspierać bezpieczeństwo, utrzymywać sesję, zapamiętywać wybory użytkownika albo — po odpowiedniej zgodzie — służyć do analityki i marketingu.
              </p>
              <p>
                E-Mechanik w aktualnej wersji używa wyłącznie cookies pierwszej strony, czyli ustawianych w domenie Platformy. Nie są one wykorzystywane do reklamy, tworzenia profili zainteresowań ani śledzenia aktywności na innych stronach.
              </p>
            </CookieSection>

            <CookieSection id="uzywane" title="2. Cookies używane w MVP">
              <div className="overflow-x-auto rounded-xl border border-forest/10">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <caption className="sr-only">Lista plików cookies używanych przez E-Mechanik</caption>
                  <thead className="bg-cloud text-ink">
                    <tr>
                      <th className="p-4 font-extrabold" scope="col">Nazwa</th>
                      <th className="p-4 font-extrabold" scope="col">Cel</th>
                      <th className="p-4 font-extrabold" scope="col">Czas</th>
                      <th className="p-4 font-extrabold" scope="col">Dostęp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-forest/10 align-top">
                    <tr>
                      <th className="p-4 font-mono text-xs font-bold text-ink" scope="row">e_mechanik_cookie_notice</th>
                      <td className="p-4">Zapamiętuje zamknięcie komunikatu o cookies, aby nie wyświetlać go przy każdej wizycie.</td>
                      <td className="p-4">12 miesięcy</td>
                      <td className="p-4">Przeglądarka i aplikacja</td>
                    </tr>
                    <tr>
                      <th className="p-4 font-mono text-xs font-bold text-ink" scope="row">e_mechanik_admin</th>
                      <td className="p-4">Utrzymuje podpisaną, zabezpieczoną sesję osoby zalogowanej do panelu administracyjnego.</td>
                      <td className="p-4">Do 8 godzin lub do wylogowania</td>
                      <td className="p-4">Tylko serwer; flaga HttpOnly</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p>
                Oba pliki są związane z podstawowym działaniem lub bezpieczeństwem Platformy. Przycisk „Rozumiem” w banerze potwierdza zapoznanie się z informacją; nie jest zgodą na analitykę ani marketing, ponieważ takie technologie nie są obecnie uruchomione.
              </p>
            </CookieSection>

            <CookieSection id="brak-sledzenia" title="3. Czego obecnie nie używamy">
              <div className="rounded-2xl bg-mint p-5">
                <div className="flex gap-3">
                  <ShieldCheck className="mt-1 shrink-0 text-forest" aria-hidden="true" />
                  <ul className="list-disc space-y-2 pl-5 marker:text-forest">
                    <li>cookies reklamowych i remarketingowych,</li>
                    <li>cookies analitycznych mierzących zachowania użytkownika,</li>
                    <li>pikseli śledzących mediów społecznościowych,</li>
                    <li>identyfikatorów służących do śledzenia pomiędzy różnymi stronami.</li>
                  </ul>
                </div>
              </div>
              <p>
                Rezerwacje, zgłoszenia serwisów i wiadomości kontaktowe nie są przechowywane w localStorage. W środowisku produkcyjnym mają trafiać do właściwie zabezpieczonej bazy danych.
              </p>
            </CookieSection>

            <CookieSection id="zarzadzanie" title="4. Jak zarządzać plikami cookies">
              <p>
                W ustawieniach przeglądarki możesz zobaczyć, usunąć lub zablokować cookies dla wybranej domeny. Nazwy opcji zależą od używanej przeglądarki i zwykle znajdują się w sekcji „Prywatność”, „Dane witryn” albo „Pliki cookies”.
              </p>
              <p>
                Usunięcie pliku <span className="font-mono text-sm text-ink">e_mechanik_cookie_notice</span> spowoduje ponowne wyświetlenie komunikatu. Zablokowanie lub usunięcie pliku <span className="font-mono text-sm text-ink">e_mechanik_admin</span> uniemożliwi utrzymanie zalogowanej sesji panelu, ale nie ograniczy publicznego wyszukiwania serwisów.
              </p>
              <div className="flex gap-3 rounded-2xl border border-forest/10 p-5">
                <Settings2 className="mt-1 shrink-0 text-forest" aria-hidden="true" />
                <p className="text-sm leading-6">
                  Ustawienia cookies są przypisane do konkretnej przeglądarki i urządzenia. Ich zmiana na telefonie nie zmieni ustawień na komputerze.
                </p>
              </div>
            </CookieSection>

            <CookieSection id="zewnetrzne" title="5. Linki i serwisy zewnętrzne">
              <p>
                Profil serwisu może zawierać link otwierający przybliżoną lokalizację w OpenStreetMap. Dopiero po przejściu na zewnętrzną stronę jej operator może stosować własne technologie i zasady prywatności. E-Mechanik nie ustawia w tym celu zewnętrznego pliku cookie na swojej stronie.
              </p>
              <p>
                Jeżeli w przyszłości pojawią się osadzone mapy, płatności, narzędzia analityczne lub czat, zostaną uruchomione dopiero po ocenie ich działania i — gdy będzie to wymagane — po uzyskaniu świadomej zgody użytkownika.
              </p>
            </CookieSection>

            <CookieSection id="zmiany" title="6. Zmiany informacji o cookies">
              <p>
                Dokument będzie aktualizowany, gdy zmieni się zakres używanych technologii. Przy istotnej zmianie baner powinien zostać wyświetlony ponownie, a dotychczasowa zgoda na opcjonalne kategorie — jeśli zostaną wprowadzone — nie powinna być rozszerzana na nowe cele bez odpowiedniej podstawy.
              </p>
              <p>
                Więcej informacji o przetwarzaniu danych znajduje się w <a className="font-bold text-forest underline" href="/polityka-prywatnosci">Polityce prywatności</a>.
              </p>
            </CookieSection>

            <div className="rounded-2xl bg-ink p-6 text-white">
              <Cookie className="text-lime" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-extrabold">Aktualny status: tylko niezbędne cookies</h2>
              <p className="mt-2 max-w-2xl leading-7 text-white/70">
                Publiczne wyszukiwanie, przeglądanie profili i formularze nie wymagają zgody na cookies analityczne ani reklamowe.
              </p>
              <ButtonLink className="mt-5" href="/mechanicy" variant="secondary">Przejdź do wyszukiwarki</ButtonLink>
            </div>
          </article>
        </div>
      </div>
    </>
  );
}
