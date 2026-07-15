# E-Mechanik data layer

This directory contains the complete Supabase/PostgreSQL schema, Row Level Security policies, atomic booking RPC, public service center asset bucket and fictional demo data.

## Local setup

After installing the Supabase CLI and Docker, run from the project root:

```bash
supabase start
supabase db reset
```

`db reset` applies migrations in order and runs `seed.sql`. Run the transactional RPC test with:

```bash
psql "$LOCAL_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/booking_rpc.sql
```

## Deploy to Supabase

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
supabase db seed
```

Never expose the `service_role` key or database password in client code. The frontend uses only the public project URL and `anon` key.

## First administrator

1. Create a regular account through Supabase Auth.
2. Run this in the project SQL Editor, replacing the email address:

```sql
update public.profiles p
set role = 'admin'::public.user_role
from auth.users u
where p.id = u.id and lower(u.email) = lower('admin@example.com');
```

The application can then check `profiles.role = 'admin'`. RLS and a trigger prevent regular users from changing their own role.

## Atomic booking

Anonymous and signed-in clients cannot insert directly into `bookings`. They call `create_booking` with the appointment, service, contact, vehicle and consent fields.

The RPC returns `booking_id`, `booking_number`, `status` and `scheduled_start`. It locks the appointment row, verifies that the service center and service are active, inserts the booking and marks the appointment as booked in one transaction. A partial unique index provides additional double-booking protection.

Each booking also creates a `pending` record in `notification_outbox`. A production Edge Function or secure worker should claim these records, send notifications, mark successful rows as `sent` and retry failures. Provider keys must remain server-side secrets.

## Images

The `mechanic-assets` bucket is publicly readable. Only administrators can upload, edit or delete JPEG, PNG or WebP files up to 5 MiB. Store the public URL in `mechanics.image_url`, `mechanics.logo_url` or `mechanics.cover_image_url`.

## Time zone

`availability_slots.starts_at` and `ends_at` use `timestamptz` and are stored as UTC instants. Demo appointments originate from local `Europe/Warsaw` time, and the interface renders them in that time zone.

## Demo data

The seed creates eight clearly labeled fictional service centers in Warsaw, Kraków, Wrocław, Gdańsk, Poznań, Katowice, Łódź and Lublin. It includes brands, expertise, four services per center, opening hours, six future appointments per center and sample rules for estimates, durations and Easy Chat.
