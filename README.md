# E-Mechanik

E-Mechanik is a complete MVP for discovering electric vehicle service centers, comparing their services and booking available appointments online. It is designed for future expansion with user accounts, payments, verified reviews, preliminary estimates and Easy Chat.

## Live demo

- Production: [https://e-mechanik.vercel.app](https://e-mechanik.vercel.app)
- Hosting: Vercel
- Database and API: Supabase Free in a European region
- Demo data: 8 fictional service centers, 32 services and dynamically generated future appointments

> All service centers, addresses, phone numbers and email addresses in the demo are fictional. The draft legal documents require review by a professional familiar with Polish law before commercial launch.

## MVP features

- Responsive landing page and full service center search
- Filters for location, date, service, expertise, vehicle brand, experience and distance
- Sorting by distance, next appointment and experience
- Browser geolocation and local Haversine distance calculations without a paid map API
- Detailed profiles with prices, duration, parts lead times, opening hours, contact details and OpenStreetMap links
- Booking flow with client/server validation, booking numbers and confirmation screens
- Atomic PostgreSQL/Supabase appointment locking to prevent double booking
- Contact and service center application forms stored in the database
- Secure admin panel for service centers, services, appointments and booking statuses
- Sitemap, robots.txt, metadata, JSON-LD, semantic HTML and keyboard support
- Honeypot protection, rate limiting, Zod validation and same-origin checks for admin writes
- Optional booking confirmation emails through Resend

## Technology

- Next.js 15 and React 19
- TypeScript
- Tailwind CSS
- Supabase/PostgreSQL
- Zod
- Vitest
- Vercel

## Local development

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Without Supabase variables, development uses a file-backed demo store at `.data/demo-store.json`. Production writes are intentionally disabled when Supabase is not configured.

Local admin credentials:

- Email: `admin@e-mechanik.local`
- Password: `Emechanik!2026`

These credentials only work when `NODE_ENV` is not `production`.

## Environment variables

Copy [`.env.example`](.env.example) to `.env.local` and configure the required values.

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Client and server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client and server | Public `anon` key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Admin operations; never expose with `NEXT_PUBLIC_` |
| `CONTACT_EMAIL` | Server/build | Contact address displayed in the application |
| `ADMIN_EMAIL` | Server only | Admin panel email address |
| `ADMIN_PASSWORD` | Server only | Long, unique admin password |
| `ADMIN_SESSION_SECRET` | Server only | Random secret with at least 32 characters |
| `NEXT_PUBLIC_SITE_URL` | Client and server | Canonical production URL |
| `RESEND_API_KEY` | Server only, optional | Resend API key |
| `BOOKING_FROM_EMAIL` | Server only, optional | Verified booking confirmation sender |

## Supabase setup

1. Create a Supabase project and save the database password.
2. Link the project with the Supabase CLI.
3. Apply the migrations in [`supabase/migrations`](supabase/migrations).
4. Run [`supabase/seed.sql`](supabase/seed.sql) if you want the fictional demo profiles.
5. Add the project URL, `anon` key and `service_role` key to the Vercel environment.

The schema stores appointments as `timestamptz` in UTC and displays them in `Europe/Warsaw`. The `create_booking` function locks the selected slot, inserts the booking and marks the slot as booked in one transaction.

The `mechanic-assets` storage bucket is created by migration. Public reads are allowed, while writes require an authorized role and are limited by file type and size.

See [supabase/README.md](supabase/README.md) for database details.

## Admin panel

In production, set `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET`, then open `/admin`. The session is HMAC-signed, stored in an `HttpOnly`, `SameSite=Lax` cookie, marked `Secure` in production and expires after eight hours.

From the panel you can:

- create, edit and deactivate service center profiles;
- add services and estimated prices;
- publish available appointments in the Europe/Warsaw time zone;
- update booking statuses (`new`, `confirmed`, `completed`, `cancelled`).

## Email confirmations

[`src/lib/email.ts`](src/lib/email.ts) sends a booking confirmation only when both `RESEND_API_KEY` and `BOOKING_FROM_EMAIL` are configured. Bookings still succeed without them, with notification status `skipped`.

Every Supabase booking also adds a record to `notification_outbox`. A production worker or Supabase Edge Function should claim pending records, send them through the selected provider and update their processing status with retry handling.

## Tests and quality checks

```bash
npm test
npm run build
```

Tests cover demo data, filtering, Haversine distance, validation, honeypots, booking persistence, double-booking protection and admin creation of service centers, services and appointments. The transactional SQL test is available at [`supabase/tests/booking_rpc.sql`](supabase/tests/booking_rpc.sql).

GitHub Actions configuration is in [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

## Vercel deployment

1. Import this GitHub repository into Vercel.
2. Keep the detected Next.js framework settings.
3. Add all production environment variables for Production and Preview.
4. Set `NEXT_PUBLIC_SITE_URL` to the final public URL.
5. Deploy and test both booking and admin workflows.

Supabase is required before the deployment can be considered production-ready. Public catalog pages still render without it, but write operations intentionally return `503`.

## Security notes

- Keep keys and passwords in environment variables.
- Use `service_role` only in server code.
- Row Level Security is enabled on application tables.
- Public clients create bookings through an atomic RPC instead of direct table inserts.
- Validation, length limits, honeypots and basic rate limiting protect forms.
- Unique constraints and slot status checks prevent double booking.
- Global security headers include `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` and `Permissions-Policy`.

Before significant traffic, move rate limiting to shared storage, add stronger bot protection, rotate secrets, enable monitoring and schedule regular backups.

## Planned features

- Customer and service center owner accounts
- Preliminary estimate rules and diagnostic requirements
- Parts delivery and service duration rules
- Easy Chat
- Verified reviews
- Payments and deposits
- Notifications and reminders
- Service center analytics, moderation and verification

## Legal status

`/privacy-policy`, `/terms` and `/cookies` contain draft English-language templates. They are not legal advice and must be completed with operator details, legal bases, retention periods, processors, complaint procedures and the final commercial model before real customer use.
