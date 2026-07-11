-- E-Mechanik: auth integration, atomic booking workflow and row-level security.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    case
      when char_length(btrim(new.raw_user_meta_data ->> 'full_name')) between 2 and 160
        then btrim(new.raw_user_meta_data ->> 'full_name')
      else null
    end,
    case
      when char_length(btrim(new.raw_user_meta_data ->> 'phone')) between 6 and 32
        then btrim(new.raw_user_meta_data ->> 'phone')
      else null
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.profiles (id)
select u.id from auth.users u
on conflict (id) do nothing;

-- SECURITY DEFINER avoids recursive profile RLS checks. The empty/default role is never admin.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select coalesce(
    (select p.role = 'admin'::public.user_role from public.profiles p where p.id = auth.uid()),
    false
  );
$$;

create or replace function public.owns_mechanic(p_mechanic_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select coalesce(
    exists (
      select 1
      from public.mechanics m
      where m.id = p_mechanic_id
        and m.owner_profile_id = auth.uid()
    ),
    false
  );
$$;

-- Prevent a normal user from promoting their own profile through a direct update.
create or replace function public.protect_profile_identity_and_role()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if new.id is distinct from old.id then
    raise exception using errcode = '42501', message = 'PROFILE_ID_IMMUTABLE';
  end if;

  -- auth.uid() is null for trusted SQL/service-role maintenance, which is required for bootstrapping.
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.is_admin() then
    raise exception using errcode = '42501', message = 'PROFILE_ROLE_CHANGE_FORBIDDEN';
  end if;

  return new;
end;
$$;

create trigger profiles_protect_identity_and_role
  before update on public.profiles
  for each row execute function public.protect_profile_identity_and_role();

-- The application uses is_active while the database also keeps a richer draft/active/inactive status.
create or replace function public.sync_mechanic_active_status()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if new.is_active then
      new.status = 'active'::public.mechanic_status;
    elsif new.status = 'active'::public.mechanic_status then
      new.is_active = true;
    end if;
  elsif new.is_active is distinct from old.is_active then
    new.status = case
      when new.is_active then 'active'::public.mechanic_status
      else 'inactive'::public.mechanic_status
    end;
  elsif new.status is distinct from old.status then
    new.is_active := (new.status = 'active'::public.mechanic_status);
  end if;
  return new;
end;
$$;

create trigger mechanics_sync_active_status
  before insert or update on public.mechanics
  for each row execute function public.sync_mechanic_active_status();

create or replace function public.attach_submission_profile()
returns trigger
language plpgsql
set search_path = public, auth
as $$
begin
  if auth.uid() is not null then
    new.submitted_by = auth.uid();
  else
    new.submitted_by = null;
  end if;
  return new;
end;
$$;

create trigger mechanic_applications_attach_profile
  before insert on public.mechanic_applications
  for each row execute function public.attach_submission_profile();
create trigger contact_messages_attach_profile
  before insert on public.contact_messages
  for each row execute function public.attach_submission_profile();

-- Any non-cancelled booking reserves its slot. Locking plus the partial unique index
-- makes this safe even when multiple clients submit at the same instant.
create or replace function public.reserve_slot_before_booking()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated integer;
begin
  if new.status <> 'cancelled'::public.booking_status then
    update public.availability_slots
       set status = 'booked'::public.slot_status,
           updated_at = now()
     where id = new.slot_id
       and mechanic_id = new.mechanic_id
       and status = 'available'::public.slot_status;

    get diagnostics v_updated = row_count;
    if v_updated <> 1 then
      raise exception using errcode = 'P0001', message = 'SLOT_UNAVAILABLE';
    end if;
  end if;

  return new;
end;
$$;

create trigger bookings_reserve_slot
  before insert on public.bookings
  for each row execute function public.reserve_slot_before_booking();
create trigger bookings_rereserve_slot
  before update of status on public.bookings
  for each row
  when (old.status = 'cancelled'::public.booking_status and new.status <> 'cancelled'::public.booking_status)
  execute function public.reserve_slot_before_booking();

create or replace function public.apply_booking_status_timestamps()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.id is distinct from old.id
     or new.booking_number is distinct from old.booking_number
     or new.mechanic_id is distinct from old.mechanic_id
     or new.slot_id is distinct from old.slot_id then
    raise exception using errcode = '42501', message = 'BOOKING_IDENTITY_IMMUTABLE';
  end if;

  if new.status is distinct from old.status then
    if new.status = 'confirmed'::public.booking_status then
      new.confirmed_at = coalesce(new.confirmed_at, now());
    elsif new.status = 'completed'::public.booking_status then
      new.completed_at = coalesce(new.completed_at, now());
    elsif new.status = 'cancelled'::public.booking_status then
      new.cancelled_at = coalesce(new.cancelled_at, now());
    end if;
  end if;
  return new;
end;
$$;

create trigger bookings_apply_status_timestamps
  before update on public.bookings
  for each row execute function public.apply_booking_status_timestamps();

create or replace function public.protect_booked_slot()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status = 'booked'::public.slot_status
     and (
       new.mechanic_id is distinct from old.mechanic_id
       or new.starts_at is distinct from old.starts_at
       or new.ends_at is distinct from old.ends_at
     ) then
    raise exception using errcode = '42501', message = 'BOOKED_SLOT_TIME_IMMUTABLE';
  end if;

  if new.status = 'available'::public.slot_status
     and exists (
       select 1 from public.bookings b
       where b.slot_id = old.id
         and b.status <> 'cancelled'::public.booking_status
     ) then
    raise exception using errcode = 'P0001', message = 'SLOT_HAS_ACTIVE_BOOKING';
  end if;

  return new;
end;
$$;

create trigger availability_slots_protect_booked
  before update on public.availability_slots
  for each row execute function public.protect_booked_slot();

create or replace function public.enqueue_booking_confirmation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_scheduled_start timestamptz;
begin
  select s.starts_at into v_scheduled_start
  from public.availability_slots s
  where s.id = new.slot_id;

  insert into public.notification_outbox (
    booking_id,
    template,
    recipient_email,
    payload
  ) values (
    new.id,
    'booking-created',
    new.customer_email,
    jsonb_build_object(
      'booking_number', new.booking_number,
      'mechanic_id', new.mechanic_id,
      'scheduled_start', v_scheduled_start,
      'customer_name', new.customer_name
    )
  )
  on conflict (booking_id, template) do nothing;

  return new;
end;
$$;

create trigger bookings_enqueue_confirmation
  after insert on public.bookings
  for each row execute function public.enqueue_booking_confirmation();

create or replace function public.release_slot_after_booking_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slot_id uuid;
begin
  if tg_op = 'DELETE' then
    if old.status <> 'cancelled'::public.booking_status then
      v_slot_id := old.slot_id;
    end if;
  elsif old.status <> 'cancelled'::public.booking_status
        and new.status = 'cancelled'::public.booking_status then
    v_slot_id := old.slot_id;
  end if;

  if v_slot_id is not null then
    update public.availability_slots s
       set status = 'available'::public.slot_status,
           updated_at = now()
     where s.id = v_slot_id
       and s.status = 'booked'::public.slot_status
       and not exists (
         select 1
         from public.bookings b
         where b.slot_id = v_slot_id
           and b.status <> 'cancelled'::public.booking_status
       );
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create trigger bookings_release_slot_after_update
  after update of status on public.bookings
  for each row execute function public.release_slot_after_booking_change();
create trigger bookings_release_slot_after_delete
  after delete on public.bookings
  for each row execute function public.release_slot_after_booking_change();

create or replace function public.create_booking(
  p_slot_id uuid,
  p_service_id uuid,
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_vehicle_brand text,
  p_vehicle_model text,
  p_vehicle_year integer,
  p_registration_number text,
  p_problem_description text,
  p_terms_accepted boolean,
  p_privacy_accepted boolean
)
returns table (
  booking_id uuid,
  booking_number text,
  status text,
  scheduled_start timestamptz
)
language plpgsql
security definer
set search_path = public, auth, extensions
as $$
declare
  v_slot public.availability_slots%rowtype;
  v_booking_id uuid := gen_random_uuid();
  v_booking_number text;
  v_profile_id uuid;
begin
  if p_terms_accepted is not true or p_privacy_accepted is not true then
    raise exception using errcode = '22023', message = 'REQUIRED_CONSENTS_NOT_ACCEPTED';
  end if;

  if char_length(btrim(coalesce(p_customer_name, ''))) not between 2 and 160 then
    raise exception using errcode = '22023', message = 'INVALID_CUSTOMER_NAME';
  end if;
  if btrim(coalesce(p_customer_email, '')) !~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' then
    raise exception using errcode = '22023', message = 'INVALID_CUSTOMER_EMAIL';
  end if;
  if char_length(btrim(coalesce(p_customer_phone, ''))) not between 6 and 32 then
    raise exception using errcode = '22023', message = 'INVALID_CUSTOMER_PHONE';
  end if;
  if char_length(btrim(coalesce(p_vehicle_brand, ''))) not between 1 and 80
     or char_length(btrim(coalesce(p_vehicle_model, ''))) not between 1 and 100 then
    raise exception using errcode = '22023', message = 'INVALID_VEHICLE';
  end if;
  if p_vehicle_year is null
     or p_vehicle_year < 1886
     or p_vehicle_year > extract(year from current_date)::integer + 1 then
    raise exception using errcode = '22023', message = 'INVALID_VEHICLE_YEAR';
  end if;
  if char_length(btrim(coalesce(p_problem_description, ''))) not between 3 and 4000 then
    raise exception using errcode = '22023', message = 'INVALID_PROBLEM_DESCRIPTION';
  end if;
  if p_registration_number is not null
     and char_length(btrim(p_registration_number)) not between 2 and 20 then
    raise exception using errcode = '22023', message = 'INVALID_REGISTRATION_NUMBER';
  end if;

  -- The row lock serializes competing requests before the booking trigger changes status.
  select s.*
    into v_slot
    from public.availability_slots s
    join public.mechanics m on m.id = s.mechanic_id
   where s.id = p_slot_id
     and m.status = 'active'::public.mechanic_status
     and m.accepts_new_clients
   for update of s;

  if not found then
    raise exception using errcode = 'P0001', message = 'SLOT_NOT_FOUND';
  end if;
  if v_slot.status <> 'available'::public.slot_status or v_slot.starts_at <= now() then
    raise exception using errcode = 'P0001', message = 'SLOT_UNAVAILABLE';
  end if;

  if p_service_id is not null and not exists (
    select 1
      from public.mechanic_services ms
     where ms.id = p_service_id
       and ms.mechanic_id = v_slot.mechanic_id
       and ms.is_active
  ) then
    raise exception using errcode = '22023', message = 'SERVICE_NOT_AVAILABLE_FOR_MECHANIC';
  end if;

  if v_slot.mechanic_service_id is not null
     and p_service_id is distinct from v_slot.mechanic_service_id then
    raise exception using errcode = '22023', message = 'SLOT_SERVICE_MISMATCH';
  end if;

  select p.id into v_profile_id
    from public.profiles p
   where p.id = auth.uid();

  v_booking_number := 'EM-'
    || to_char(clock_timestamp() at time zone 'Europe/Warsaw', 'YYYYMMDD')
    || '-'
    || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));

  insert into public.bookings (
    id,
    booking_number,
    mechanic_id,
    slot_id,
    mechanic_service_id,
    customer_profile_id,
    customer_name,
    customer_email,
    customer_phone,
    vehicle_brand,
    vehicle_model,
    vehicle_year,
    registration_number,
    problem_description,
    status,
    terms_accepted_at,
    privacy_accepted_at
  ) values (
    v_booking_id,
    v_booking_number,
    v_slot.mechanic_id,
    v_slot.id,
    p_service_id,
    v_profile_id,
    btrim(p_customer_name),
    lower(btrim(p_customer_email)),
    btrim(p_customer_phone),
    btrim(p_vehicle_brand),
    btrim(p_vehicle_model),
    p_vehicle_year,
    nullif(upper(btrim(p_registration_number)), ''),
    btrim(p_problem_description),
    'new'::public.booking_status,
    now(),
    now()
  );

  return query
  select
    v_booking_id,
    v_booking_number,
    'new'::text,
    v_slot.starts_at;
end;
$$;

-- RLS -----------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.specializations enable row level security;
alter table public.vehicle_brands enable row level security;
alter table public.services enable row level security;
alter table public.mechanics enable row level security;
alter table public.mechanic_locations enable row level security;
alter table public.mechanic_specializations enable row level security;
alter table public.mechanic_vehicle_brands enable row level security;
alter table public.mechanic_services enable row level security;
alter table public.opening_hours enable row level security;
alter table public.availability_slots enable row level security;
alter table public.bookings enable row level security;
alter table public.notification_outbox enable row level security;
alter table public.mechanic_applications enable row level security;
alter table public.contact_messages enable row level security;
alter table public.estimate_rules enable row level security;
alter table public.service_duration_rules enable row level security;
alter table public.chat_questions enable row level security;
alter table public.chat_conversations enable row level security;
alter table public.chat_messages enable row level security;

create policy profiles_read_own_or_admin on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy profiles_update_own_or_admin on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

create policy specializations_public_read on public.specializations
  for select to anon, authenticated
  using (is_active or public.is_admin());
create policy specializations_admin_manage on public.specializations
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy vehicle_brands_public_read on public.vehicle_brands
  for select to anon, authenticated
  using (is_active or public.is_admin());
create policy vehicle_brands_admin_manage on public.vehicle_brands
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy services_public_read on public.services
  for select to anon, authenticated
  using (is_active or public.is_admin());
create policy services_admin_manage on public.services
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy mechanics_public_read on public.mechanics
  for select to anon, authenticated
  using (
    status = 'active'::public.mechanic_status
    or owner_profile_id = auth.uid()
    or public.is_admin()
  );
create policy mechanics_admin_manage on public.mechanics
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy mechanic_locations_public_read on public.mechanic_locations
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.mechanics m
      where m.id = mechanic_id and m.status = 'active'::public.mechanic_status
    )
    or public.owns_mechanic(mechanic_id)
    or public.is_admin()
  );
create policy mechanic_locations_admin_manage on public.mechanic_locations
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy mechanic_specializations_public_read on public.mechanic_specializations
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.mechanics m
      where m.id = mechanic_id and m.status = 'active'::public.mechanic_status
    )
    or public.owns_mechanic(mechanic_id)
    or public.is_admin()
  );
create policy mechanic_specializations_admin_manage on public.mechanic_specializations
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy mechanic_vehicle_brands_public_read on public.mechanic_vehicle_brands
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.mechanics m
      where m.id = mechanic_id and m.status = 'active'::public.mechanic_status
    )
    or public.owns_mechanic(mechanic_id)
    or public.is_admin()
  );
create policy mechanic_vehicle_brands_admin_manage on public.mechanic_vehicle_brands
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy mechanic_services_public_read on public.mechanic_services
  for select to anon, authenticated
  using (
    (is_active and exists (
      select 1 from public.mechanics m
      where m.id = mechanic_id and m.status = 'active'::public.mechanic_status
    ))
    or public.owns_mechanic(mechanic_id)
    or public.is_admin()
  );
create policy mechanic_services_admin_manage on public.mechanic_services
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy opening_hours_public_read on public.opening_hours
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.mechanics m
      where m.id = mechanic_id and m.status = 'active'::public.mechanic_status
    )
    or public.owns_mechanic(mechanic_id)
    or public.is_admin()
  );
create policy opening_hours_admin_manage on public.opening_hours
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy availability_slots_public_read on public.availability_slots
  for select to anon, authenticated
  using (
    (
      status = 'available'::public.slot_status
      and starts_at > now()
      and exists (
        select 1 from public.mechanics m
        where m.id = mechanic_id and m.status = 'active'::public.mechanic_status
      )
    )
    or public.owns_mechanic(mechanic_id)
    or public.is_admin()
  );
create policy availability_slots_admin_manage on public.availability_slots
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy bookings_participant_read on public.bookings
  for select to authenticated
  using (
    customer_profile_id = auth.uid()
    or public.owns_mechanic(mechanic_id)
    or public.is_admin()
  );
create policy bookings_admin_update on public.bookings
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy bookings_admin_delete on public.bookings
  for delete to authenticated
  using (public.is_admin());
-- There is deliberately no INSERT policy. create_booking is the only public write path.

create policy notification_outbox_admin_manage on public.notification_outbox
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy mechanic_applications_anon_insert on public.mechanic_applications
  for insert to anon
  with check (
    submitted_by is null
    and status = 'new'::public.application_status
    and admin_note is null
  );
create policy mechanic_applications_authenticated_insert on public.mechanic_applications
  for insert to authenticated
  with check (
    (submitted_by is null or submitted_by = auth.uid())
    and status = 'new'::public.application_status
    and admin_note is null
  );
create policy mechanic_applications_authenticated_read_own on public.mechanic_applications
  for select to authenticated
  using (submitted_by = auth.uid() or public.is_admin());
create policy mechanic_applications_admin_manage on public.mechanic_applications
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy contact_messages_anon_insert on public.contact_messages
  for insert to anon
  with check (
    submitted_by is null
    and status = 'new'::public.message_status
    and admin_note is null
  );
create policy contact_messages_authenticated_insert on public.contact_messages
  for insert to authenticated
  with check (
    (submitted_by is null or submitted_by = auth.uid())
    and status = 'new'::public.message_status
    and admin_note is null
  );
create policy contact_messages_authenticated_read_own on public.contact_messages
  for select to authenticated
  using (submitted_by = auth.uid() or public.is_admin());
create policy contact_messages_admin_manage on public.contact_messages
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy estimate_rules_public_read on public.estimate_rules
  for select to anon, authenticated
  using (
    (is_active and exists (
      select 1
      from public.mechanic_services ms
      join public.mechanics m on m.id = ms.mechanic_id
      where ms.id = mechanic_service_id and ms.is_active
        and m.status = 'active'::public.mechanic_status
    ))
    or public.is_admin()
  );
create policy estimate_rules_admin_manage on public.estimate_rules
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy service_duration_rules_public_read on public.service_duration_rules
  for select to anon, authenticated
  using (
    (is_active and exists (
      select 1
      from public.mechanic_services ms
      join public.mechanics m on m.id = ms.mechanic_id
      where ms.id = mechanic_service_id and ms.is_active
        and m.status = 'active'::public.mechanic_status
    ))
    or public.is_admin()
  );
create policy service_duration_rules_admin_manage on public.service_duration_rules
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy chat_questions_public_read on public.chat_questions
  for select to anon, authenticated
  using (is_active or public.is_admin());
create policy chat_questions_admin_manage on public.chat_questions
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy chat_conversations_participant_read on public.chat_conversations
  for select to authenticated
  using (
    customer_profile_id = auth.uid()
    or public.owns_mechanic(mechanic_id)
    or public.is_admin()
  );
create policy chat_conversations_customer_insert on public.chat_conversations
  for insert to authenticated
  with check (customer_profile_id = auth.uid() and status = 'open'::public.chat_conversation_status);
create policy chat_conversations_admin_manage on public.chat_conversations
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy chat_messages_participant_read on public.chat_messages
  for select to authenticated
  using (
    exists (
      select 1 from public.chat_conversations c
      where c.id = conversation_id
        and (
          c.customer_profile_id = auth.uid()
          or public.owns_mechanic(c.mechanic_id)
          or public.is_admin()
        )
    )
  );
create policy chat_messages_participant_insert on public.chat_messages
  for insert to authenticated
  with check (
    sender_profile_id = auth.uid()
    and exists (
      select 1 from public.chat_conversations c
      where c.id = conversation_id
        and (
          (c.customer_profile_id = auth.uid() and sender_type = 'customer'::public.chat_sender_type)
          or (public.owns_mechanic(c.mechanic_id) and sender_type = 'mechanic'::public.chat_sender_type)
          or (public.is_admin() and sender_type = 'admin'::public.chat_sender_type)
        )
    )
  );
create policy chat_messages_admin_manage on public.chat_messages
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Explicit API privileges. RLS remains the authority for every table operation.
grant usage on schema public to anon, authenticated;
revoke all on all tables in schema public from anon;
grant select on public.specializations, public.vehicle_brands, public.services,
  public.mechanics, public.mechanic_locations, public.mechanic_specializations,
  public.mechanic_vehicle_brands, public.mechanic_services,
  public.opening_hours, public.availability_slots,
  public.estimate_rules, public.service_duration_rules, public.chat_questions
  to anon, authenticated;
grant insert on public.mechanic_applications, public.contact_messages to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Server-only administrative routes use the service_role key. RLS is bypassed
-- by that role, but explicit object privileges are still required when the
-- project's "Automatically expose new tables" option is disabled.
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select, update on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

revoke execute on all functions in schema public from public, anon, authenticated;
revoke all on function public.is_admin() from public;
revoke all on function public.owns_mechanic(uuid) from public;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.owns_mechanic(uuid) to anon, authenticated;

revoke all on function public.create_booking(
  uuid, uuid, text, text, text, text, text, integer, text, text, boolean, boolean
) from public;
grant execute on function public.create_booking(
  uuid, uuid, text, text, text, text, text, integer, text, text, boolean, boolean
) to anon, authenticated;

revoke all on function public.handle_new_user() from public;
revoke all on function public.protect_profile_identity_and_role() from public;
revoke all on function public.reserve_slot_before_booking() from public;
revoke all on function public.release_slot_after_booking_change() from public;
revoke all on function public.attach_submission_profile() from public;
revoke all on function public.enqueue_booking_confirmation() from public;
revoke all on function public.protect_booked_slot() from public;

comment on function public.create_booking(
  uuid, uuid, text, text, text, text, text, integer, text, text, boolean, boolean
) is 'Atomically validates and books one available slot. Safe for concurrent anon/authenticated calls.';
