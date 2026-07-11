# E-Mechanik

Kompletne MVP platformy do wyszukiwania serwisów samochodów elektrycznych, porównywania ich oferty i rezerwowania wolnych terminów. Aplikacja jest przygotowana pod dalszy rozwój o konta, płatności, opinie, wstępne wyceny i Easy Chat.

## Działająca wersja

- produkcja: [https://e-mechanik.vercel.app](https://e-mechanik.vercel.app)
- hosting: Vercel Hobby;
- baza i API: Supabase Free, projekt `E-Mechanik` w regionie europejskim;
- dane: 8 fikcyjnych serwisów, 32 oferty i 48 przyszłych terminów.

> Wszystkie serwisy, adresy, telefony i e-maile w danych demonstracyjnych są fikcyjne. Robocze dokumenty prawne wymagają weryfikacji przez osobę znającą polskie prawo przed komercyjnym uruchomieniem.

## Co działa w MVP

- responsywna strona główna i pełna wyszukiwarka;
- 8 fikcyjnych profili demo z 8 miast Polski, 32 usługami i terminami generowanymi dla `Europe/Warsaw`;
- filtrowanie według lokalizacji, terminu, usługi, specjalizacji, marki, doświadczenia i odległości;
- sortowanie według odległości, najbliższego terminu i doświadczenia;
- geolokalizacja przeglądarki i obliczanie odległości metodą Haversine bez płatnego API map;
- profile serwisów z ofertą, zakresem cen, czasem, częściami, godzinami, kontaktem i OpenStreetMap;
- rezerwacja usługi i terminu, walidacja klient/serwer, numer rezerwacji i ekran potwierdzenia;
- atomowa blokada terminu w PostgreSQL/Supabase oraz dodatkowe ograniczenie unikalności;
- formularz kontaktowy i formularz zgłoszenia serwisu zapisywane w bazie;
- zabezpieczony sesją panel administratora do dodawania/edycji/dezaktywacji serwisów, usług, terminów i statusów rezerwacji;
- statusy rezerwacji: `new`, `confirmed`, `completed`, `cancelled`;
- własne logo, favicon i ilustracje SVG bez zewnętrznych praw autorskich;
- sitemap, robots.txt, metadane, JSON-LD, semantyczny HTML i obsługa klawiatury;
- podstawowy antyspam: honeypot, limit żądań, walidacja Zod i kontrola pochodzenia żądań panelu;
- gotowy outbox i opcjonalna funkcja wysyłki potwierdzenia przez Resend.

## Technologie

- Next.js 15 (App Router), React 19, TypeScript;
- Tailwind CSS 3;
- Supabase: PostgreSQL, RLS, Auth-ready schema, Storage i RPC;
- Zod do walidacji;
- Vitest i Testing Library;
- Vercel jako docelowy hosting.

## Architektura danych

Aplikacja korzysta z repozytorium w [`src/lib/repository.ts`](src/lib/repository.ts):

- po ustawieniu zmiennych Supabase odczyty i zapisy trafiają do PostgreSQL;
- bez Supabase w środowisku lokalnym uruchamia się plikowy tryb demo w `.data/demo-store.json`, aby można było od razu testować formularze i panel;
- w produkcji zapisy bez skonfigurowanego Supabase są celowo blokowane kodem `503` — nie ma nietrwałego fallbacku na Vercel ani `localStorage`.

Docelowy model znajduje się w migracjach [`supabase/migrations`](supabase/migrations). Obejmuje:

`profiles`, `mechanics`, `mechanic_locations`, `specializations`, `mechanic_specializations`, `vehicle_brands`, `mechanic_vehicle_brands`, `services`, `mechanic_services`, `opening_hours`, `availability_slots`, `bookings`, `mechanic_applications`, `contact_messages`, `notification_outbox`, `estimate_rules`, `service_duration_rules`, `chat_questions`, `chat_conversations` i `chat_messages`.

Terminy są przechowywane jako `timestamptz` (UTC), a prezentowane w `Europe/Warsaw`. Migracje dodają klucze obce, indeksy, ograniczenia, RLS i funkcję `create_booking`, która blokuje slot `FOR UPDATE`, zapisuje rezerwację i zmienia status slotu w jednej transakcji.

## Uruchomienie lokalne

Wymagania: Node.js 20+ i npm.

```bash
npm install
copy .env.example .env.local
npm run dev
```

Otwórz `http://localhost:3000`.

Bez wpisania kluczy Supabase aplikacja startuje z gotowymi danymi demo. Lokalny panel:

- e-mail: `admin@e-mechanik.local`
- hasło: `Emechanik!2026`

Te dane działają wyłącznie, gdy `NODE_ENV` nie jest `production`.

## Zmienne środowiskowe

Skopiuj [`.env.example`](.env.example) i uzupełnij:

| Zmienna | Gdzie | Znaczenie |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | klient i serwer | URL projektu Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | klient i serwer | publiczny klucz `anon` |
| `SUPABASE_SERVICE_ROLE_KEY` | tylko serwer | operacje administratora; nigdy nie używać z `NEXT_PUBLIC_` |
| `CONTACT_EMAIL` | serwer/build | adres kontaktowy pokazywany w aplikacji |
| `ADMIN_EMAIL` | serwer | login panelu MVP |
| `ADMIN_PASSWORD` | tylko serwer | długie, unikalne hasło panelu |
| `ADMIN_SESSION_SECRET` | tylko serwer | losowy sekret min. 32 znaki |
| `NEXT_PUBLIC_SITE_URL` | klient i serwer | kanoniczny adres produkcyjny |
| `RESEND_API_KEY` | tylko serwer, opcjonalnie | klucz dostawcy poczty |
| `BOOKING_FROM_EMAIL` | tylko serwer, opcjonalnie | zweryfikowany nadawca, np. `E-Mechanik <rezerwacje@domena.pl>` |

Wygenerowanie sekretu sesji w PowerShell:

```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))
```

## Konfiguracja Supabase

1. Utwórz nowy projekt w Supabase i zapisz hasło bazy.
2. Zainstaluj lub uruchom CLI przez `npx`.
3. Z katalogu projektu wykonaj:

```bash
npx supabase login
npx supabase link --project-ref TWOJ_PROJECT_REF
npx supabase db push
npx supabase db seed
```

4. W Supabase: **Project Settings → API** skopiuj URL, klucz `anon` i `service_role` do środowiska Vercel. `service_role` ma pozostać wyłącznie po stronie serwera.
5. Sprawdź tabele i polityki w SQL Editor. Szczegóły są w [`supabase/README.md`](supabase/README.md).

Alternatywnie zawartość migracji można wykonać kolejno w SQL Editor, a na końcu uruchomić [`supabase/seed.sql`](supabase/seed.sql).

Bucket `mechanic-assets` jest tworzony migracją. Publiczny odczyt jest dozwolony, a zapis/edycja/usuwanie wymagają roli administratora. Obsługiwane typy i limit pliku są ograniczone polityką bucketu.

## Panel administratora

W produkcji ustaw `ADMIN_EMAIL`, `ADMIN_PASSWORD` i `ADMIN_SESSION_SECRET`, a następnie wejdź na `/admin`. Sesja jest podpisana HMAC, przechowywana w cookie `HttpOnly`, `SameSite=Lax`, `Secure` w produkcji i wygasa po 8 godzinach.

Dodanie mechanika bez edycji kodu:

1. `/admin` → **Serwisy** → **Dodaj serwis**;
2. uzupełnij nazwę, slug, opis, adres, współrzędne, doświadczenie, specjalizacje, marki i kontakt;
3. pole grafiki przyjmuje publiczny URL z bucketu `mechanic-assets` albo ścieżkę do lokalnego SVG;
4. zapisz profil, następnie w **Usługi** dodaj ofertę;
5. w **Terminy** wybierz serwis i dodaj początek/koniec w czasie polskim.

Dezaktywacja odbywa się przez zmianę statusu serwisu na `nieaktywny`. Dzięki temu istniejące rezerwacje zachowują spójność historyczną.

## Zmiana adresu kontaktowego

Ustaw `CONTACT_EMAIL` w `.env.local` oraz w **Vercel → Project → Settings → Environment Variables**, po czym wykonaj ponowne wdrożenie. Placeholder to `kontakt@e-mechanik.pl`. Miejsca użycia są opisane komentarzem w [`src/app/kontakt/page.tsx`](src/app/kontakt/page.tsx) i wspólnym footerze.

## Powiadomienia e-mail

Funkcja [`src/lib/email.ts`](src/lib/email.ts) wysyła potwierdzenie przez API Resend tylko wtedy, gdy ustawiono `RESEND_API_KEY` i `BOOKING_FROM_EMAIL`. Bez nich rezerwacja nadal działa, a odpowiedź API ma status powiadomienia `skipped`.

W Supabase każda rezerwacja dodaje też rekord do `notification_outbox`. Dla bardziej niezawodnej wysyłki produkcyjnej rekomendowany jest worker lub Supabase Edge Function, która:

1. pobiera rekordy `pending`;
2. wysyła wiadomość przez wybranego dostawcę;
3. ustawia `sent` i `processed_at` albo zapisuje błąd oraz ponawia próbę.

Klucz dostawcy poczty musi być sekretem serwera/Edge Function, nigdy zmienną publiczną.

## Testy i kontrola jakości

```bash
npm run typecheck
npm test
npm run build
```

Testy obejmują dane demo, filtrowanie, Haversine, walidację, honeypot, zapis rezerwacji, ochronę przed podwójną rezerwacją oraz administracyjne dodanie serwisu, usługi i terminu. SQL ma dodatkowy test transakcyjny [`supabase/tests/booking_rpc.sql`](supabase/tests/booking_rpc.sql), który należy wykonać na lokalnym Postgresie/Supabase.

CI dla GitHub znajduje się w [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

## Wdrożenie na Vercel

1. Umieść repozytorium na GitHubie.
2. W Vercel wybierz **Add New → Project → Import Git Repository**.
3. Framework zostanie rozpoznany jako Next.js; komenda build to `npm run build`.
4. Dodaj wszystkie produkcyjne zmienne wymienione wyżej dla środowisk Production i Preview.
5. Ustaw `NEXT_PUBLIC_SITE_URL` na końcowy adres, np. `https://e-mechanik.vercel.app`.
6. Wdróż i wykonaj test rezerwacji oraz panelu.

Bez Supabase publiczne strony katalogu nadal się renderują, ale produkcyjne formularze zapisujące zwracają celowo `503`. Dlatego migracja i zmienne Supabase są wymagane przed uznaniem wdrożenia za produkcyjne.

## Koszty i limity (stan: 11 lipca 2026)

MVP może kosztować **0 zł/mies.** podczas niekomercyjnych testów mieszczących się w darmowych limitach.

### Vercel Hobby — 0 USD/mies.

Według [oficjalnej dokumentacji Hobby](https://vercel.com/docs/plans/hobby) plan jest przeznaczony wyłącznie do osobistych, niekomercyjnych projektów. Obejmuje m.in. 1 mln wywołań funkcji/mies., 4 CPU-h, 360 GB-h pamięci, 1 mln Edge Requests, 6 000 minut buildów i maks. 60 s działania funkcji. [Limity Vercel](https://vercel.com/docs/limits) przewidują m.in. 100 wdrożeń/dzień, 45 min na build, jeden równoległy build i 100 MB źródeł przy wdrożeniu CLI.

Przed komercyjnym uruchomieniem należy przejść na plan zgodny z komercyjnym użyciem (zwykle Pro) i sprawdzić aktualny cennik.

### Supabase Free — 0 USD/mies.

Według [oficjalnego cennika Supabase](https://supabase.com/pricing) i [dokumentacji rozliczeń](https://supabase.com/docs/guides/platform/billing-on-supabase): maks. 2 aktywne projekty, 500 MB bazy na projekt, 1 GB Storage, 5 GB egress, 50 000 MAU, 500 000 wywołań Edge Functions, 2 mln wiadomości Realtime i 200 szczytowych połączeń Realtime.

Darmowy projekt o niskiej aktywności może zostać [wstrzymany po około 7 dniach](https://supabase.com/docs/guides/platform/free-project-pausing); można go wznowić z dashboardu przez 90 dni. Przekroczenie 500 MB bazy może włączyć tryb tylko do odczytu. Dla działania komercyjnego i bez automatycznego usypiania rekomendowany jest Supabase Pro (aktualnie od 25 USD/mies., należy zweryfikować przed zakupem).

Limity i ceny mogą się zmienić; przed uruchomieniem należy ponownie sprawdzić powyższe oficjalne strony.

## Bezpieczeństwo

- klucze i hasła tylko w zmiennych środowiskowych;
- `service_role` używany wyłącznie w kodzie serwerowym;
- RLS na wszystkich tabelach użytkowych;
- klient publiczny nie ma bezpośredniego `INSERT` do `bookings`, tylko dostęp do atomowego RPC;
- użytkownik nie może aktualizować cudzej rezerwacji;
- panel wymaga podpisanej sesji i sprawdza origin dla mutacji;
- formularze mają walidację Zod po stronie API, limity długości, honeypot i prosty limit zapytań;
- status terminu i częściowy indeks unikalny chronią przed podwójną rezerwacją;
- nagłówki `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` i `Permissions-Policy` są ustawiane globalnie.

Przed większym ruchem należy przenieść rate limiting do współdzielonego magazynu (np. Upstash), dodać Cloudflare Turnstile, rotację sekretów, monitoring i regularne backupy.

## Funkcje przygotowane na później

- konta klientów i właścicieli serwisów (`profiles`, relacja `owner_id`);
- orientacyjne wyceny (`estimate_rules`, zakres cen, czynniki i wymóg diagnostyki);
- czas realizacji i dostawa części (`service_duration_rules`);
- Easy Chat (`chat_questions`, `chat_conversations`, `chat_messages`);
- opinie po zweryfikowanej, zakończonej rezerwacji;
- płatności i depozyty;
- lepszy kalendarz, blokady czasowe i przypomnienia;
- kolejka e-mail/SMS z retry;
- analityka serwisów, moderacja i proces weryfikacji.

## Struktura projektu

```text
src/app/                 strony i API App Router
src/components/          UI, formularze, wyszukiwarka i panel
src/lib/                 dane demo, repozytorium, walidacja, auth i e-mail
public/                  autorskie SVG i favicon
supabase/migrations/     schemat, RLS, RPC i Storage
supabase/seed.sql        8 fikcyjnych serwisów demonstracyjnych
supabase/tests/          test atomowej rezerwacji w PostgreSQL
```

## Dokumenty prawne

`/polityka-prywatnosci`, `/regulamin` i `/cookies` są roboczymi szablonami informacyjnymi. Nie są poradą prawną i wymagają uzupełnienia danych administratora, podstaw prawnych, okresów retencji, procesorów, zasad reklamacji i modelu komercyjnego przed uruchomieniem dla prawdziwych klientów.
