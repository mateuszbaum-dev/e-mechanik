# Warstwa danych E-Mechanik

Folder zawiera kompletny model Supabase/PostgreSQL, polityki RLS, atomowe RPC rezerwacji, publiczny bucket na grafiki serwisów oraz fikcyjne dane demonstracyjne.

## Uruchomienie lokalne

Po zainstalowaniu Supabase CLI i Dockera, z katalogu głównego projektu:

```bash
supabase start
supabase db reset
```

`db reset` wykonuje migracje w kolejności i automatycznie uruchamia `seed.sql`. Test transakcyjny RPC można uruchomić na lokalnej bazie poleceniem:

```bash
psql "$LOCAL_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/booking_rpc.sql
```

## Wdrożenie do projektu Supabase

```bash
supabase login
supabase link --project-ref TWOJ_PROJECT_REF
supabase db push
supabase db seed
```

Nie należy umieszczać `service_role` ani hasła bazy w kodzie klienckim. Frontend używa wyłącznie publicznego URL projektu i klucza `anon`.

## Pierwszy administrator

1. Załóż zwykłe konto przez Supabase Auth.
2. W SQL Editor projektu wykonaj jako właściciel bazy (podstaw właściwy e-mail):

```sql
update public.profiles p
set role = 'admin'::public.user_role
from auth.users u
where p.id = u.id and lower(u.email) = lower('admin@example.com');
```

Panel aplikacji może następnie sprawdzać `profiles.role = 'admin'`. Zwykły użytkownik nie może sam zmienić swojej roli — chronią to jednocześnie RLS i trigger.

## Rezerwacja

Anonimowy lub zalogowany klient nie ma bezpośredniego prawa `INSERT` do `bookings`. Powinien wywołać RPC `create_booking` z dokładnie tymi parametrami:

```ts
const { data, error } = await supabase.rpc("create_booking", {
  p_slot_id: slotId,
  p_service_id: serviceId ?? null,
  p_customer_name: name,
  p_customer_email: email,
  p_customer_phone: phone,
  p_vehicle_brand: brand,
  p_vehicle_model: model,
  p_vehicle_year: year,
  p_registration_number: registrationNumber ?? null,
  p_problem_description: description,
  p_terms_accepted: true,
  p_privacy_accepted: true,
});
```

RPC zwraca `booking_id`, `booking_number`, `status` i `scheduled_start`. Funkcja blokuje wiersz terminu, sprawdza aktywność serwisu i usługi, zapisuje rezerwację oraz zmienia termin na `booked` w jednej transakcji. Częściowy indeks unikalny jest dodatkową ochroną przed podwójną rezerwacją.

Każda rezerwacja tworzy też rekord `pending` w `notification_outbox`. Aby uruchomić prawdziwe wiadomości, należy skonfigurować dostawcę (np. Resend), utworzyć Supabase Edge Function lub bezpieczny worker odczytujący rekordy `pending`, a klucz dostawcy zapisać jako sekret funkcji. Po wysyłce worker powinien ustawić `status = 'sent'` i `processed_at`; przy błędzie zwiększyć `attempt_count`, zapisać `last_error` i wyznaczyć późniejsze `available_at`. Klucz dostawcy nie może trafić do frontendu.

## Obrazy

Bucket `mechanic-assets` jest publiczny do odczytu. Tylko administrator może przesyłać, zmieniać i usuwać pliki JPEG, PNG lub WebP do 5 MiB. Publiczny URL pliku należy zapisać w `mechanics.image_url` (główna grafika używana przez aplikację), `mechanics.logo_url` albo `mechanics.cover_image_url`.

## Strefa czasowa

`availability_slots.starts_at` i `ends_at` są typu `timestamptz`; PostgreSQL przechowuje momenty w UTC. Terminy demonstracyjne są tworzone z lokalnego czasu `Europe/Warsaw`, a interfejs powinien renderować je w tej samej strefie.

## Dane demo

Seed tworzy osiem jednoznacznie oznaczonych, fikcyjnych serwisów z Warszawy, Krakowa, Wrocławia, Gdańska, Poznania, Katowic, Łodzi i Lublina. Dodaje marki, specjalizacje, po 4 oferty, godziny pracy, sześć przyszłych terminów na serwis oraz przykładowe reguły przyszłej wyceny, czasu i Easy Chat.
