-- E-Mechanik: core relational model
-- All appointment instants are stored as timestamptz (UTC internally by PostgreSQL).
-- The UI should render them in Europe/Warsaw.

create extension if not exists pgcrypto with schema extensions;
create extension if not exists btree_gist with schema extensions;
set search_path = public, extensions;

create type public.user_role as enum ('user', 'mechanic', 'admin');
create type public.mechanic_status as enum ('draft', 'active', 'inactive');
create type public.slot_status as enum ('available', 'held', 'booked', 'blocked');
create type public.booking_status as enum ('new', 'confirmed', 'completed', 'cancelled');
create type public.application_status as enum ('new', 'in_review', 'accepted', 'rejected');
create type public.message_status as enum ('new', 'in_progress', 'closed');
create type public.notification_status as enum ('pending', 'processing', 'sent', 'failed');
create type public.chat_conversation_status as enum ('open', 'closed', 'archived');
create type public.chat_sender_type as enum ('customer', 'mechanic', 'admin', 'system');
create type public.chat_canned_answer as enum (
  'yes',
  'no',
  'contact_us',
  'more_information_needed',
  'available_by_arrangement'
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'user',
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_full_name_length check (full_name is null or char_length(full_name) between 2 and 160),
  constraint profiles_phone_length check (phone is null or char_length(phone) between 6 and 32)
);

create table public.specializations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint specializations_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint specializations_name_length check (char_length(name) between 2 and 120)
);

create table public.vehicle_brands (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint vehicle_brands_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint vehicle_brands_name_length check (char_length(name) between 1 and 80)
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  description text,
  category text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint services_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint services_name_length check (char_length(name) between 2 and 160),
  constraint services_category_allowed check (category in (
    'diagnostics', 'battery', 'charging', 'electrical', 'drivetrain',
    'climate', 'maintenance', 'software', 'inspection'
  ))
);

create table public.mechanics (
  id uuid primary key default gen_random_uuid(),
  owner_profile_id uuid references public.profiles(id) on delete set null,
  slug text not null unique,
  name text not null,
  short_description text not null,
  description text not null,
  contact_email text,
  contact_phone text,
  website text,
  image_url text,
  logo_url text,
  cover_image_url text,
  years_experience integer not null default 0,
  status public.mechanic_status not null default 'draft',
  is_active boolean not null default false,
  is_demo boolean not null default false,
  is_featured boolean not null default false,
  accepts_new_clients boolean not null default true,
  amenities text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint mechanics_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint mechanics_name_length check (char_length(name) between 2 and 160),
  constraint mechanics_short_description_length check (char_length(short_description) between 10 and 320),
  constraint mechanics_description_length check (char_length(description) between 20 and 8000),
  constraint mechanics_email_format check (contact_email is null or contact_email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
  constraint mechanics_phone_length check (contact_phone is null or char_length(contact_phone) between 6 and 32),
  constraint mechanics_years_experience_range check (years_experience between 0 and 100),
  constraint mechanics_active_status_consistency check (
    is_active = (status = 'active'::public.mechanic_status)
  )
);

create index mechanics_status_featured_idx on public.mechanics (status, is_featured desc);
create index mechanics_active_featured_idx on public.mechanics (is_active, is_featured desc);
create index mechanics_active_experience_idx on public.mechanics (is_active, years_experience desc);
create index mechanics_owner_profile_idx on public.mechanics (owner_profile_id) where owner_profile_id is not null;

create table public.mechanic_locations (
  id uuid primary key default gen_random_uuid(),
  mechanic_id uuid not null references public.mechanics(id) on delete cascade,
  label text not null default 'Siedziba główna',
  address_line_1 text not null,
  address_line_2 text,
  postal_code text not null,
  city text not null,
  voivodeship text,
  country_code char(2) not null default 'PL',
  latitude numeric(9, 6) not null,
  longitude numeric(9, 6) not null,
  is_approximate boolean not null default true,
  is_primary boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint mechanic_locations_postal_code_length check (char_length(postal_code) between 3 and 12),
  constraint mechanic_locations_latitude_range check (latitude between -90 and 90),
  constraint mechanic_locations_longitude_range check (longitude between -180 and 180),
  constraint mechanic_locations_country_code_uppercase check (country_code = upper(country_code)),
  constraint mechanic_locations_mechanic_key unique (mechanic_id)
);

create unique index mechanic_locations_one_primary_idx
  on public.mechanic_locations (mechanic_id)
  where is_primary;
create index mechanic_locations_city_idx on public.mechanic_locations (lower(city));
create index mechanic_locations_postal_code_idx on public.mechanic_locations (postal_code);
create index mechanic_locations_coordinates_idx on public.mechanic_locations (latitude, longitude);

create table public.mechanic_specializations (
  mechanic_id uuid not null references public.mechanics(id) on delete cascade,
  specialization_id uuid not null references public.specializations(id) on delete restrict,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (mechanic_id, specialization_id)
);

create index mechanic_specializations_specialization_idx
  on public.mechanic_specializations (specialization_id, mechanic_id);

create table public.mechanic_vehicle_brands (
  mechanic_id uuid not null references public.mechanics(id) on delete cascade,
  vehicle_brand_id uuid not null references public.vehicle_brands(id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (mechanic_id, vehicle_brand_id)
);

create index mechanic_vehicle_brands_brand_idx
  on public.mechanic_vehicle_brands (vehicle_brand_id, mechanic_id);

create table public.mechanic_services (
  id uuid primary key default gen_random_uuid(),
  mechanic_id uuid not null references public.mechanics(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete restrict,
  custom_name text,
  custom_description text,
  price_min_gross numeric(12, 2),
  price_max_gross numeric(12, 2),
  currency char(3) not null default 'PLN',
  price_factors text[] not null default '{}',
  requires_initial_diagnosis boolean not null default false,
  standard_duration_minutes integer,
  additional_diagnostic_minutes integer not null default 0,
  parts_lead_time_min_days integer,
  parts_lead_time_max_days integer,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint mechanic_services_mechanic_service_key unique (mechanic_id, service_id),
  constraint mechanic_services_id_mechanic_key unique (id, mechanic_id),
  constraint mechanic_services_price_nonnegative check (
    (price_min_gross is null or price_min_gross >= 0) and
    (price_max_gross is null or price_max_gross >= 0)
  ),
  constraint mechanic_services_price_order check (
    price_min_gross is null or price_max_gross is null or price_max_gross >= price_min_gross
  ),
  constraint mechanic_services_duration_positive check (
    standard_duration_minutes is null or standard_duration_minutes between 5 and 43200
  ),
  constraint mechanic_services_diagnostic_duration_nonnegative check (
    additional_diagnostic_minutes between 0 and 43200
  ),
  constraint mechanic_services_parts_wait_order check (
    (parts_lead_time_min_days is null or parts_lead_time_min_days >= 0)
    and (parts_lead_time_max_days is null or parts_lead_time_max_days >= 0)
    and (
      parts_lead_time_min_days is null
      or parts_lead_time_max_days is null
      or parts_lead_time_max_days >= parts_lead_time_min_days
    )
  ),
  constraint mechanic_services_currency_uppercase check (currency = upper(currency))
);

create index mechanic_services_service_idx on public.mechanic_services (service_id, mechanic_id);
create index mechanic_services_active_idx on public.mechanic_services (mechanic_id, is_active);

create table public.opening_hours (
  id uuid primary key default gen_random_uuid(),
  mechanic_id uuid not null references public.mechanics(id) on delete cascade,
  day_of_week smallint not null,
  day_label text not null,
  opens_at time,
  closes_at time,
  is_closed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint opening_hours_weekday_key unique (mechanic_id, day_of_week),
  constraint opening_hours_weekday_range check (day_of_week between 1 and 7),
  constraint mechanic_opening_hours_consistency check (
    (is_closed and opens_at is null and closes_at is null)
    or
    (not is_closed and opens_at is not null and closes_at is not null and closes_at > opens_at)
  )
);

create table public.availability_slots (
  id uuid primary key default gen_random_uuid(),
  mechanic_id uuid not null references public.mechanics(id) on delete cascade,
  mechanic_service_id uuid,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  time_zone text not null default 'Europe/Warsaw',
  status public.slot_status not null default 'available',
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint availability_slots_id_mechanic_key unique (id, mechanic_id),
  constraint availability_slots_mechanic_start_key unique (mechanic_id, starts_at),
  constraint availability_slots_service_mechanic_fk
    foreign key (mechanic_service_id, mechanic_id)
    references public.mechanic_services(id, mechanic_id)
    on delete restrict,
  constraint availability_slots_time_order check (ends_at > starts_at),
  constraint availability_slots_duration_limit check (ends_at <= starts_at + interval '7 days'),
  constraint availability_slots_timezone check (time_zone = 'Europe/Warsaw'),
  constraint availability_slots_no_overlap exclude using gist (
    mechanic_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  )
);

create index availability_slots_public_lookup_idx
  on public.availability_slots (mechanic_id, starts_at)
  where status = 'available';
create index availability_slots_status_start_idx
  on public.availability_slots (status, starts_at);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_number text not null unique,
  mechanic_id uuid not null references public.mechanics(id) on delete restrict,
  slot_id uuid not null,
  mechanic_service_id uuid,
  customer_profile_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  vehicle_brand text not null,
  vehicle_model text not null,
  vehicle_year integer not null,
  registration_number text,
  problem_description text not null,
  status public.booking_status not null default 'new',
  terms_accepted_at timestamptz not null,
  privacy_accepted_at timestamptz not null,
  marketing_consent boolean not null default false,
  confirmed_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  cancellation_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_slot_mechanic_fk
    foreign key (slot_id, mechanic_id)
    references public.availability_slots(id, mechanic_id)
    on delete restrict,
  constraint bookings_service_mechanic_fk
    foreign key (mechanic_service_id, mechanic_id)
    references public.mechanic_services(id, mechanic_id)
    on delete restrict,
  constraint bookings_id_mechanic_key unique (id, mechanic_id),
  constraint bookings_number_format check (booking_number ~ '^EM-[0-9]{8}-[A-Z0-9]{10}$'),
  constraint bookings_customer_name_length check (char_length(customer_name) between 2 and 160),
  constraint bookings_email_format check (customer_email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
  constraint bookings_phone_length check (char_length(customer_phone) between 6 and 32),
  constraint bookings_vehicle_brand_length check (char_length(vehicle_brand) between 1 and 80),
  constraint bookings_vehicle_model_length check (char_length(vehicle_model) between 1 and 100),
  constraint bookings_vehicle_year_range check (vehicle_year between 1886 and 2100),
  constraint bookings_registration_number_length check (
    registration_number is null or char_length(registration_number) between 2 and 20
  ),
  constraint bookings_problem_description_length check (char_length(problem_description) between 3 and 4000)
);

-- A cancelled appointment may be replaced, while every non-cancelled booking owns the slot.
create unique index bookings_one_active_per_slot_idx
  on public.bookings (slot_id)
  where status <> 'cancelled';
create index bookings_mechanic_created_idx on public.bookings (mechanic_id, created_at desc);
create index bookings_customer_profile_idx on public.bookings (customer_profile_id, created_at desc)
  where customer_profile_id is not null;
create index bookings_status_idx on public.bookings (status, created_at desc);

-- Transactional outbox for a future email provider/Edge Function integration.
create table public.notification_outbox (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  channel text not null default 'email',
  template text not null,
  recipient_email text not null,
  payload jsonb not null default '{}'::jsonb,
  status public.notification_status not null default 'pending',
  attempt_count integer not null default 0,
  available_at timestamptz not null default now(),
  processed_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint notification_outbox_booking_template_key unique (booking_id, template),
  constraint notification_outbox_channel_email check (channel = 'email'),
  constraint notification_outbox_template_length check (char_length(template) between 2 and 120),
  constraint notification_outbox_email_format check (recipient_email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
  constraint notification_outbox_payload_object check (jsonb_typeof(payload) = 'object'),
  constraint notification_outbox_attempt_nonnegative check (attempt_count >= 0)
);

create index notification_outbox_worker_idx
  on public.notification_outbox (status, available_at)
  where status in ('pending', 'failed');

create table public.mechanic_applications (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid references public.profiles(id) on delete set null,
  service_name text not null,
  contact_name text not null,
  email text not null,
  phone text not null,
  city text not null,
  specializations text not null,
  years_experience integer not null,
  message text,
  privacy_accepted_at timestamptz not null default now(),
  status public.application_status not null default 'new',
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint mechanic_applications_service_name_length check (char_length(service_name) between 2 and 160),
  constraint mechanic_applications_contact_name_length check (char_length(contact_name) between 2 and 160),
  constraint mechanic_applications_email_format check (email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
  constraint mechanic_applications_phone_length check (char_length(phone) between 6 and 32),
  constraint mechanic_applications_city_length check (char_length(city) between 2 and 120),
  constraint mechanic_applications_specializations_length check (char_length(specializations) between 3 and 500),
  constraint mechanic_applications_years_range check (years_experience between 0 and 100),
  constraint mechanic_applications_message_length check (message is null or char_length(message) <= 4000)
);

create index mechanic_applications_status_created_idx
  on public.mechanic_applications (status, created_at desc);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid references public.profiles(id) on delete set null,
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  privacy_accepted_at timestamptz not null default now(),
  status public.message_status not null default 'new',
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint contact_messages_name_length check (char_length(name) between 2 and 160),
  constraint contact_messages_email_format check (email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
  constraint contact_messages_subject_length check (char_length(subject) between 3 and 200),
  constraint contact_messages_message_length check (char_length(message) between 5 and 6000)
);

create index contact_messages_status_created_idx on public.contact_messages (status, created_at desc);

-- Future estimates: a mechanic may attach several conditional rules to one offer.
create table public.estimate_rules (
  id uuid primary key default gen_random_uuid(),
  mechanic_service_id uuid not null references public.mechanic_services(id) on delete cascade,
  name text not null,
  price_min numeric(12, 2) not null,
  price_max numeric(12, 2) not null,
  currency char(3) not null default 'PLN',
  factors jsonb not null default '[]'::jsonb,
  diagnostic_required boolean not null default false,
  customer_note text,
  valid_from timestamptz,
  valid_until timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint estimate_rules_name_length check (char_length(name) between 2 and 160),
  constraint estimate_rules_prices check (price_min >= 0 and price_max >= price_min),
  constraint estimate_rules_factors_array check (jsonb_typeof(factors) = 'array'),
  constraint estimate_rules_validity check (valid_until is null or valid_from is null or valid_until > valid_from),
  constraint estimate_rules_currency_uppercase check (currency = upper(currency)),
  constraint estimate_rules_service_name_key unique (mechanic_service_id, name)
);

create index estimate_rules_service_active_idx
  on public.estimate_rules (mechanic_service_id, is_active);

-- Durations are numeric to make filtering and calculations predictable.
create table public.service_duration_rules (
  id uuid primary key default gen_random_uuid(),
  mechanic_service_id uuid not null references public.mechanic_services(id) on delete cascade,
  name text not null,
  standard_duration_minutes integer not null,
  diagnostic_duration_minutes integer not null default 0,
  parts_wait_min_days integer not null default 0,
  parts_wait_max_days integer not null default 0,
  total_duration_min_minutes integer,
  total_duration_max_minutes integer,
  factors jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint service_duration_rules_name_length check (char_length(name) between 2 and 160),
  constraint service_duration_rules_standard_positive check (standard_duration_minutes between 5 and 43200),
  constraint service_duration_rules_diagnostic_nonnegative check (diagnostic_duration_minutes between 0 and 43200),
  constraint service_duration_rules_parts_wait_nonnegative check (
    parts_wait_min_days >= 0 and parts_wait_max_days >= parts_wait_min_days
  ),
  constraint service_duration_rules_total_order check (
    (total_duration_min_minutes is null or total_duration_min_minutes >= 5)
    and (total_duration_max_minutes is null or total_duration_max_minutes >= 5)
    and (
      total_duration_min_minutes is null
      or total_duration_max_minutes is null
      or total_duration_max_minutes >= total_duration_min_minutes
    )
  ),
  constraint service_duration_rules_factors_array check (jsonb_typeof(factors) = 'array'),
  constraint service_duration_rules_service_name_key unique (mechanic_service_id, name)
);

create index service_duration_rules_service_active_idx
  on public.service_duration_rules (mechanic_service_id, is_active);

create table public.chat_questions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  question text not null,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chat_questions_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint chat_questions_question_length check (char_length(question) between 5 and 300)
);

create table public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  customer_profile_id uuid references public.profiles(id) on delete set null,
  mechanic_id uuid not null references public.mechanics(id) on delete restrict,
  booking_id uuid,
  anonymous_email text,
  status public.chat_conversation_status not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  closed_at timestamptz,
  constraint chat_conversations_participant check (
    customer_profile_id is not null or anonymous_email is not null
  ),
  constraint chat_conversations_booking_mechanic_fk
    foreign key (booking_id, mechanic_id)
    references public.bookings(id, mechanic_id)
    on delete restrict,
  constraint chat_conversations_anonymous_email_format check (
    anonymous_email is null or anonymous_email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
  )
);

create index chat_conversations_customer_idx
  on public.chat_conversations (customer_profile_id, updated_at desc)
  where customer_profile_id is not null;
create index chat_conversations_mechanic_idx
  on public.chat_conversations (mechanic_id, status, updated_at desc);
create index chat_conversations_booking_idx
  on public.chat_conversations (booking_id)
  where booking_id is not null;

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  sender_profile_id uuid references public.profiles(id) on delete set null,
  sender_type public.chat_sender_type not null,
  question_id uuid references public.chat_questions(id) on delete set null,
  canned_answer public.chat_canned_answer,
  body text,
  created_at timestamptz not null default now(),
  constraint chat_messages_content_required check (
    question_id is not null or canned_answer is not null or nullif(btrim(body), '') is not null
  ),
  constraint chat_messages_body_length check (body is null or char_length(body) <= 4000)
);

create index chat_messages_conversation_created_idx
  on public.chat_messages (conversation_id, created_at);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger services_set_updated_at before update on public.services
  for each row execute function public.set_updated_at();
create trigger mechanics_set_updated_at before update on public.mechanics
  for each row execute function public.set_updated_at();
create trigger mechanic_locations_set_updated_at before update on public.mechanic_locations
  for each row execute function public.set_updated_at();
create trigger mechanic_services_set_updated_at before update on public.mechanic_services
  for each row execute function public.set_updated_at();
create trigger opening_hours_set_updated_at before update on public.opening_hours
  for each row execute function public.set_updated_at();
create trigger availability_slots_set_updated_at before update on public.availability_slots
  for each row execute function public.set_updated_at();
create trigger bookings_set_updated_at before update on public.bookings
  for each row execute function public.set_updated_at();
create trigger notification_outbox_set_updated_at before update on public.notification_outbox
  for each row execute function public.set_updated_at();
create trigger mechanic_applications_set_updated_at before update on public.mechanic_applications
  for each row execute function public.set_updated_at();
create trigger contact_messages_set_updated_at before update on public.contact_messages
  for each row execute function public.set_updated_at();
create trigger estimate_rules_set_updated_at before update on public.estimate_rules
  for each row execute function public.set_updated_at();
create trigger service_duration_rules_set_updated_at before update on public.service_duration_rules
  for each row execute function public.set_updated_at();
create trigger chat_questions_set_updated_at before update on public.chat_questions
  for each row execute function public.set_updated_at();
create trigger chat_conversations_set_updated_at before update on public.chat_conversations
  for each row execute function public.set_updated_at();

comment on table public.mechanics is 'EV service businesses; demo rows are fictional.';
comment on table public.availability_slots is 'Appointment instants stored as timestamptz and rendered in Europe/Warsaw.';
comment on table public.bookings is 'Customer appointment records; anonymous creation is allowed only via create_booking RPC.';
comment on table public.estimate_rules is 'Future pricing rules, including conditional factors and diagnostic requirement.';
comment on table public.service_duration_rules is 'Future work, diagnostic and parts lead-time estimates.';
comment on table public.chat_conversations is 'Future Easy Chat conversations linked to customer, mechanic and optionally booking.';
