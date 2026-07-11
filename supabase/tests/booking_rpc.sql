-- Run after migrations and seed, e.g. with psql or from a disposable local database.
-- The transaction is always rolled back and therefore does not consume a demo slot.
begin;

do $$
declare
  v_slot_id uuid;
  v_booking_id uuid;
  v_double_booking_blocked boolean := false;
begin
  select s.id into v_slot_id
  from public.availability_slots s
  where s.status = 'available'::public.slot_status
    and s.starts_at > now()
  order by s.starts_at
  limit 1;

  if v_slot_id is null then
    raise exception 'TEST_SETUP_FAILED_NO_AVAILABLE_SLOT';
  end if;

  select created.booking_id into v_booking_id
  from public.create_booking(
    v_slot_id,
    null,
    'Test Rezerwacji',
    'booking-test@example.com',
    '+48 000 000 999',
    'Testowa marka',
    'Testowy model',
    2024,
    null,
    'Kontrolny opis problemu',
    true,
    true
  ) created;

  if v_booking_id is null then
    raise exception 'TEST_FAILED_BOOKING_NOT_CREATED';
  end if;

  if not exists (
    select 1 from public.availability_slots
    where id = v_slot_id and status = 'booked'::public.slot_status
  ) then
    raise exception 'TEST_FAILED_SLOT_NOT_MARKED_BOOKED';
  end if;

  if not exists (
    select 1 from public.notification_outbox
    where booking_id = v_booking_id
      and template = 'booking-created'
      and status = 'pending'::public.notification_status
  ) then
    raise exception 'TEST_FAILED_CONFIRMATION_NOT_ENQUEUED';
  end if;

  begin
    perform public.create_booking(
      v_slot_id,
      null,
      'Drugi Test',
      'second-booking-test@example.com',
      '+48 000 000 998',
      'Testowa marka',
      'Testowy model',
      2024,
      null,
      'Próba podwójnej rezerwacji',
      true,
      true
    );
  exception
    when others then
      if sqlerrm = 'SLOT_UNAVAILABLE' then
        v_double_booking_blocked := true;
      else
        raise;
      end if;
  end;

  if not v_double_booking_blocked then
    raise exception 'TEST_FAILED_DOUBLE_BOOKING_WAS_NOT_BLOCKED';
  end if;

  if (select count(*) from public.bookings where slot_id = v_slot_id and status <> 'cancelled') <> 1 then
    raise exception 'TEST_FAILED_ACTIVE_BOOKING_COUNT';
  end if;
end;
$$;

rollback;
