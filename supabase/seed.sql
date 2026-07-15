-- E-Mechanik demo seed
-- Every workshop below is fictional and marked as a demo business.

insert into public.specializations (id, slug, name, description) values
  ('20000000-0000-4000-8000-000000000001', 'battery-diagnostics', 'Battery diagnostics', 'Traction battery health, capacity and module balance testing.'),
  ('20000000-0000-4000-8000-000000000002', 'high-voltage', 'High-voltage systems', 'Diagnostics and safe handling of high-voltage systems.'),
  ('20000000-0000-4000-8000-000000000003', 'charging-systems', 'Charging systems', 'Sockets, on-board chargers and charging point communication.'),
  ('20000000-0000-4000-8000-000000000004', 'ev-electronics', 'EV electronics', 'Controllers, wiring harnesses and low-voltage EV systems.'),
  ('20000000-0000-4000-8000-000000000005', 'drive-units', 'Motors and drivetrains', 'Electric motors, inverters and reduction gearboxes.'),
  ('20000000-0000-4000-8000-000000000006', 'thermal-management', 'Thermal management', 'Heat pumps and battery and drivetrain cooling.'),
  ('20000000-0000-4000-8000-000000000007', 'software-diagnostics', 'Computer diagnostics', 'Parameter and fault reading plus software diagnostics.'),
  ('20000000-0000-4000-8000-000000000008', 'chassis-brakes', 'EV brakes and suspension', 'Mechanical systems adapted to the characteristics of heavier EVs.')
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  is_active = true;

insert into public.vehicle_brands (id, slug, name) values
  ('30000000-0000-4000-8000-000000000001', 'tesla', 'Tesla'),
  ('30000000-0000-4000-8000-000000000002', 'nissan', 'Nissan'),
  ('30000000-0000-4000-8000-000000000003', 'bmw', 'BMW'),
  ('30000000-0000-4000-8000-000000000004', 'hyundai', 'Hyundai'),
  ('30000000-0000-4000-8000-000000000005', 'kia', 'Kia'),
  ('30000000-0000-4000-8000-000000000006', 'volkswagen', 'Volkswagen'),
  ('30000000-0000-4000-8000-000000000007', 'renault', 'Renault'),
  ('30000000-0000-4000-8000-000000000008', 'audi', 'Audi'),
  ('30000000-0000-4000-8000-000000000009', 'mercedes-benz', 'Mercedes-Benz'),
  ('30000000-0000-4000-8000-000000000010', 'skoda', 'Škoda'),
  ('30000000-0000-4000-8000-000000000011', 'ford', 'Ford'),
  ('30000000-0000-4000-8000-000000000012', 'volvo', 'Volvo')
on conflict (slug) do update set name = excluded.name, is_active = true;

insert into public.services (id, slug, name, description, category) values
  ('40000000-0000-4000-8000-000000000001', 'battery-health-check', 'Battery health test', 'Traction battery parameter measurement and health report.', 'battery'),
  ('40000000-0000-4000-8000-000000000002', 'computer-diagnostics', 'EV computer diagnostics', 'Fault and live-data reading with initial issue identification.', 'diagnostics'),
  ('40000000-0000-4000-8000-000000000003', 'charging-system-repair', 'Charging system diagnostics', 'Inspection of the socket, on-board charger and charging communication.', 'charging'),
  ('40000000-0000-4000-8000-000000000004', 'high-voltage-repair', 'High-voltage system repair', 'Diagnostics and repair of selected HV system components.', 'electrical'),
  ('40000000-0000-4000-8000-000000000005', 'ev-inspection', 'Scheduled EV inspection', 'Inspection of the chassis, brakes, tires and basic EV parameters.', 'maintenance'),
  ('40000000-0000-4000-8000-000000000006', 'heat-pump-ac', 'Heat pump and climate control service', 'Diagnostics of the cabin and battery thermal system.', 'climate'),
  ('40000000-0000-4000-8000-000000000007', 'brakes-suspension', 'Brakes and suspension', 'Inspection and repair of electric vehicle brakes and suspension.', 'maintenance'),
  ('40000000-0000-4000-8000-000000000008', 'pre-purchase-inspection', 'Pre-purchase EV inspection', 'Multi-point used EV inspection with a basic battery report.', 'inspection')
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  category = excluded.category,
  is_active = true;

insert into public.mechanics (
  id, slug, name, short_description, description, contact_email, contact_phone, image_url,
  years_experience, status, is_active, is_demo, is_featured, amenities
) values
  (
    '10000000-0000-4000-8000-000000000001',
    'voltpro-centrum-demo',
    'VoltPro Centrum (DEMO)',
    'A fictional Warsaw demo center specializing in batteries and EV diagnostics.',
    'A fictional center created solely for the E-Mechanik demo. The sample team handles battery diagnostics, electronics and software for popular electric vehicles.',
    'warszawa@e-mechanik.example', '+48 000 000 101', '/mechanic-placeholder-01.svg', 12, 'active', true, true, true,
    array['Parking', 'Waiting room', 'Wi-Fi']
  ),
  (
    '10000000-0000-4000-8000-000000000002',
    'ekonaped-lab-demo',
    'EkoNapęd Lab (DEMO)',
    'A fictional Kraków demo center focused on charging and vehicle electronics.',
    'A fictional demo company showing how a service center can present on-board charger, low-voltage system and EV computer diagnostics.',
    'krakow@e-mechanik.example', '+48 000 000 102', '/mechanic-placeholder-02.svg', 9, 'active', true, true, true,
    array['Parking', 'Card payments']
  ),
  (
    '10000000-0000-4000-8000-000000000003',
    'bateria-plus-demo',
    'Bateria+ Serwis (DEMO)',
    'A fictional Wrocław demo center for batteries, HV systems and thermal management.',
    'A fictional sample center created for platform testing. Its profile presents traction battery, high-voltage and component cooling services.',
    'wroclaw@e-mechanik.example', '+48 000 000 103', '/mechanic-placeholder-03.svg', 14, 'active', true, true, true,
    array['Waiting room', 'Wi-Fi']
  ),
  (
    '10000000-0000-4000-8000-000000000004',
    'polnoc-ev-garage-demo',
    'Północ EV Garage (DEMO)',
    'A fictional Gdańsk demo center for EV inspections, brakes and checks.',
    'A fictional demo profile that does not represent a real business. It shows scheduled inspections, pre-purchase checks and electric vehicle chassis servicing.',
    'gdansk@e-mechanik.example', '+48 000 000 104', '/mechanic-placeholder-04.svg', 7, 'active', true, true, false,
    array['Parking']
  ),
  (
    '10000000-0000-4000-8000-000000000005',
    'zielony-moment-demo',
    'Zielony Moment (DEMO)',
    'A fictional Poznań demo center for drivetrains, thermal systems and charging.',
    'A sample center that exists only in the E-Mechanik demo database. Its profile illustrates expertise in electric drivetrains, heat pumps and charging systems.',
    'poznan@e-mechanik.example', '+48 000 000 105', '/mechanic-placeholder-01.svg', 11, 'active', true, true, false,
    array['Parking', 'Card payments']
  ),
  (
    '10000000-0000-4000-8000-000000000006',
    'slaski-volt-demo',
    'Śląski Volt (DEMO)',
    'A fictional Katowice demo center for high-voltage systems and EV electronics.',
    'A fictional business created for testing. The profile demonstrates an experienced center offering HV, vehicle electronics and traction battery services.',
    'katowice@e-mechanik.example', '+48 000 000 106', '/mechanic-placeholder-02.svg', 16, 'active', true, true, true,
    array['Parking', 'Waiting room']
  ),
  (
    '10000000-0000-4000-8000-000000000007',
    'elektromobil-service-demo',
    'ElektroMobil Service (DEMO)',
    'A fictional Łódź demo center for computer diagnostics, software and drivetrains.',
    'A fictional profile used to test E-Mechanik features. It presents sample diagnostics, pre-purchase inspections and EV drivetrain services.',
    'lodz@e-mechanik.example', '+48 000 000 107', '/mechanic-placeholder-03.svg', 8, 'active', true, true, false,
    array['Wi-Fi', 'Card payments']
  ),
  (
    '10000000-0000-4000-8000-000000000008',
    'lubelskie-ev-studio-demo',
    'Lubelskie EV Studio (DEMO)',
    'A fictional Lublin demo center for batteries, inspections and charging systems.',
    'This center is not a real business and exists only for demonstration. The profile combines battery checks, scheduled inspections and charging issue diagnostics.',
    'lublin@e-mechanik.example', '+48 000 000 108', '/mechanic-placeholder-04.svg', 10, 'active', true, true, false,
    array['Parking', 'Waiting room']
  )
on conflict (slug) do update set
  name = excluded.name,
  short_description = excluded.short_description,
  description = excluded.description,
  contact_email = excluded.contact_email,
  contact_phone = excluded.contact_phone,
  image_url = excluded.image_url,
  years_experience = excluded.years_experience,
  status = excluded.status,
  is_active = excluded.is_active,
  is_demo = excluded.is_demo,
  is_featured = excluded.is_featured,
  amenities = excluded.amenities;

insert into public.mechanic_locations (
  id, mechanic_id, label, address_line_1, postal_code, city, voivodeship,
  latitude, longitude, is_primary
) values
  ('11000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'Demo location', '12 Demonstracyjna Street', '00-001', 'Warsaw', 'Masovia', 52.229676, 21.012229, true),
  ('11000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'Demo location', '8 Przykładowa Street', '30-001', 'Kraków', 'Lesser Poland', 50.064650, 19.944980, true),
  ('11000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000003', 'Demo location', '21 Testowa Street', '50-001', 'Wrocław', 'Lower Silesia', 51.107883, 17.038538, true),
  ('11000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000004', 'Demo location', '4 Prototypowa Street', '80-001', 'Gdańsk', 'Pomerania', 54.352025, 18.646638, true),
  ('11000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000005', 'Demo location', '17 Makietowa Street', '60-001', 'Poznań', 'Greater Poland', 52.406374, 16.925168, true),
  ('11000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000006', 'Demo location', '6 Wirtualna Street', '40-001', 'Katowice', 'Silesia', 50.264892, 19.023782, true),
  ('11000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000007', 'Demo location', '15 Pilotażowa Street', '90-001', 'Łódź', 'Łódź', 51.759248, 19.455983, true),
  ('11000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000008', 'Demo location', '9 Modelowa Street', '20-001', 'Lublin', 'Lublin', 51.246454, 22.568446, true)
on conflict (id) do update set
  address_line_1 = excluded.address_line_1,
  postal_code = excluded.postal_code,
  city = excluded.city,
  voivodeship = excluded.voivodeship,
  latitude = excluded.latitude,
  longitude = excluded.longitude;

with mapping(mechanic_slug, specialization_slug, is_primary) as (
  values
    ('voltpro-centrum-demo', 'battery-diagnostics', true),
    ('voltpro-centrum-demo', 'software-diagnostics', false),
    ('voltpro-centrum-demo', 'ev-electronics', false),
    ('ekonaped-lab-demo', 'charging-systems', true),
    ('ekonaped-lab-demo', 'ev-electronics', false),
    ('ekonaped-lab-demo', 'software-diagnostics', false),
    ('bateria-plus-demo', 'high-voltage', true),
    ('bateria-plus-demo', 'battery-diagnostics', false),
    ('bateria-plus-demo', 'thermal-management', false),
    ('polnoc-ev-garage-demo', 'chassis-brakes', true),
    ('polnoc-ev-garage-demo', 'software-diagnostics', false),
    ('zielony-moment-demo', 'drive-units', true),
    ('zielony-moment-demo', 'thermal-management', false),
    ('zielony-moment-demo', 'charging-systems', false),
    ('slaski-volt-demo', 'high-voltage', true),
    ('slaski-volt-demo', 'ev-electronics', false),
    ('slaski-volt-demo', 'battery-diagnostics', false),
    ('elektromobil-service-demo', 'software-diagnostics', true),
    ('elektromobil-service-demo', 'drive-units', false),
    ('lubelskie-ev-studio-demo', 'battery-diagnostics', true),
    ('lubelskie-ev-studio-demo', 'charging-systems', false),
    ('lubelskie-ev-studio-demo', 'chassis-brakes', false)
)
insert into public.mechanic_specializations (mechanic_id, specialization_id, is_primary)
select m.id, s.id, mapping.is_primary
from mapping
join public.mechanics m on m.slug = mapping.mechanic_slug
join public.specializations s on s.slug = mapping.specialization_slug
on conflict (mechanic_id, specialization_id) do update set is_primary = excluded.is_primary;

with mapping(mechanic_slug, brand_slug) as (
  values
    ('voltpro-centrum-demo', 'tesla'), ('voltpro-centrum-demo', 'bmw'),
    ('voltpro-centrum-demo', 'volkswagen'), ('voltpro-centrum-demo', 'audi'),
    ('ekonaped-lab-demo', 'hyundai'), ('ekonaped-lab-demo', 'kia'),
    ('ekonaped-lab-demo', 'nissan'), ('ekonaped-lab-demo', 'renault'),
    ('bateria-plus-demo', 'tesla'), ('bateria-plus-demo', 'volkswagen'),
    ('bateria-plus-demo', 'skoda'), ('bateria-plus-demo', 'audi'),
    ('polnoc-ev-garage-demo', 'nissan'), ('polnoc-ev-garage-demo', 'renault'),
    ('polnoc-ev-garage-demo', 'ford'), ('polnoc-ev-garage-demo', 'volvo'),
    ('zielony-moment-demo', 'bmw'), ('zielony-moment-demo', 'mercedes-benz'),
    ('zielony-moment-demo', 'hyundai'), ('zielony-moment-demo', 'kia'),
    ('slaski-volt-demo', 'tesla'), ('slaski-volt-demo', 'bmw'),
    ('slaski-volt-demo', 'audi'), ('slaski-volt-demo', 'mercedes-benz'),
    ('elektromobil-service-demo', 'volkswagen'), ('elektromobil-service-demo', 'skoda'),
    ('elektromobil-service-demo', 'ford'), ('elektromobil-service-demo', 'volvo'),
    ('lubelskie-ev-studio-demo', 'nissan'), ('lubelskie-ev-studio-demo', 'renault'),
    ('lubelskie-ev-studio-demo', 'hyundai'), ('lubelskie-ev-studio-demo', 'kia')
)
insert into public.mechanic_vehicle_brands (mechanic_id, vehicle_brand_id)
select m.id, b.id
from mapping
join public.mechanics m on m.slug = mapping.mechanic_slug
join public.vehicle_brands b on b.slug = mapping.brand_slug
on conflict (mechanic_id, vehicle_brand_id) do nothing;

with offers(mechanic_slug, service_slug, price_min, price_max, duration_minutes, diagnostic_required) as (
  values
    ('voltpro-centrum-demo', 'battery-health-check', 249::numeric, 449::numeric, 90, false),
    ('voltpro-centrum-demo', 'computer-diagnostics', 179::numeric, 299::numeric, 60, false),
    ('voltpro-centrum-demo', 'high-voltage-repair', 450::numeric, 2600::numeric, 240, true),
    ('voltpro-centrum-demo', 'pre-purchase-inspection', 399::numeric, 599::numeric, 150, false),
    ('ekonaped-lab-demo', 'charging-system-repair', 280::numeric, 1400::numeric, 150, true),
    ('ekonaped-lab-demo', 'computer-diagnostics', 160::numeric, 260::numeric, 60, false),
    ('ekonaped-lab-demo', 'ev-inspection', 220::numeric, 390::numeric, 90, false),
    ('ekonaped-lab-demo', 'pre-purchase-inspection', 370::numeric, 550::numeric, 150, false),
    ('bateria-plus-demo', 'battery-health-check', 290::numeric, 520::numeric, 120, false),
    ('bateria-plus-demo', 'high-voltage-repair', 500::numeric, 3200::numeric, 300, true),
    ('bateria-plus-demo', 'heat-pump-ac', 320::numeric, 1800::numeric, 180, true),
    ('bateria-plus-demo', 'computer-diagnostics', 190::numeric, 320::numeric, 75, false),
    ('polnoc-ev-garage-demo', 'ev-inspection', 190::numeric, 330::numeric, 90, false),
    ('polnoc-ev-garage-demo', 'brakes-suspension', 250::numeric, 1700::numeric, 180, true),
    ('polnoc-ev-garage-demo', 'pre-purchase-inspection', 340::numeric, 520::numeric, 150, false),
    ('polnoc-ev-garage-demo', 'computer-diagnostics', 170::numeric, 270::numeric, 60, false),
    ('zielony-moment-demo', 'heat-pump-ac', 300::numeric, 1750::numeric, 180, true),
    ('zielony-moment-demo', 'charging-system-repair', 260::numeric, 1500::numeric, 150, true),
    ('zielony-moment-demo', 'ev-inspection', 230::numeric, 390::numeric, 90, false),
    ('zielony-moment-demo', 'computer-diagnostics', 180::numeric, 290::numeric, 60, false),
    ('slaski-volt-demo', 'high-voltage-repair', 480::numeric, 3000::numeric, 300, true),
    ('slaski-volt-demo', 'battery-health-check', 260::numeric, 490::numeric, 120, false),
    ('slaski-volt-demo', 'computer-diagnostics', 190::numeric, 310::numeric, 75, false),
    ('slaski-volt-demo', 'charging-system-repair', 290::numeric, 1600::numeric, 180, true),
    ('elektromobil-service-demo', 'computer-diagnostics', 160::numeric, 280::numeric, 60, false),
    ('elektromobil-service-demo', 'pre-purchase-inspection', 350::numeric, 540::numeric, 150, false),
    ('elektromobil-service-demo', 'ev-inspection', 210::numeric, 360::numeric, 90, false),
    ('elektromobil-service-demo', 'brakes-suspension', 240::numeric, 1550::numeric, 180, true),
    ('lubelskie-ev-studio-demo', 'battery-health-check', 230::numeric, 420::numeric, 90, false),
    ('lubelskie-ev-studio-demo', 'charging-system-repair', 250::numeric, 1300::numeric, 150, true),
    ('lubelskie-ev-studio-demo', 'ev-inspection', 190::numeric, 340::numeric, 90, false),
    ('lubelskie-ev-studio-demo', 'pre-purchase-inspection', 330::numeric, 500::numeric, 150, false)
)
insert into public.mechanic_services (
  mechanic_id, service_id, price_min_gross, price_max_gross, standard_duration_minutes,
  requires_initial_diagnosis, custom_description, price_factors,
  additional_diagnostic_minutes, parts_lead_time_min_days, parts_lead_time_max_days
)
select
  m.id,
  s.id,
  offers.price_min,
  offers.price_max,
  offers.duration_minutes,
  offers.diagnostic_required,
  'Sample demo offer — the final scope and price require confirmation by the service center.',
  array['vehicle model', 'fault scope', 'parts cost'],
  case when offers.diagnostic_required then 60 else 0 end,
  case when offers.diagnostic_required then 1 else 0 end,
  case when offers.diagnostic_required then 7 else 2 end
from offers
join public.mechanics m on m.slug = offers.mechanic_slug
join public.services s on s.slug = offers.service_slug
on conflict (mechanic_id, service_id) do update set
  price_min_gross = excluded.price_min_gross,
  price_max_gross = excluded.price_max_gross,
  standard_duration_minutes = excluded.standard_duration_minutes,
  requires_initial_diagnosis = excluded.requires_initial_diagnosis,
  custom_description = excluded.custom_description,
  price_factors = excluded.price_factors,
  additional_diagnostic_minutes = excluded.additional_diagnostic_minutes,
  parts_lead_time_min_days = excluded.parts_lead_time_min_days,
  parts_lead_time_max_days = excluded.parts_lead_time_max_days,
  is_active = true;

with weekdays(day_of_week, day_label) as (
  values
    (1::smallint, 'Monday'),
    (2::smallint, 'Tuesday'),
    (3::smallint, 'Wednesday'),
    (4::smallint, 'Thursday'),
    (5::smallint, 'Friday'),
    (6::smallint, 'Saturday'),
    (7::smallint, 'Sunday')
), demo_mechanics as (
  select id from public.mechanics where slug like '%-demo'
)
insert into public.opening_hours (
  mechanic_id, day_of_week, day_label, opens_at, closes_at, is_closed
)
select
  m.id,
  w.day_of_week,
  w.day_label,
  case when w.day_of_week <= 5 then time '08:00' else null end,
  case when w.day_of_week <= 5 then time '17:00' else null end,
  w.day_of_week > 5
from demo_mechanics m
cross join weekdays w
on conflict (mechanic_id, day_of_week) do update set
  day_label = excluded.day_label,
  opens_at = excluded.opens_at,
  closes_at = excluded.closes_at,
  is_closed = excluded.is_closed;

-- Generate six upcoming weekday slots per demo mechanic in Europe/Warsaw.
with local_calendar as (
  select local_today + day_offset as local_day
  from (
    select (now() at time zone 'Europe/Warsaw')::date as local_today
  ) calendar_anchor
  cross join generate_series(1, 16) day_offset
  where extract(isodow from local_today + day_offset) between 1 and 5
), future_days as (
  select local_day, row_number() over (order by local_day) as day_number
  from local_calendar
  limit 6
), demo_mechanics as (
  select id, row_number() over (order by slug) as mechanic_number
  from public.mechanics
  where slug like '%-demo'
), generated_slots as (
  select
    m.id as mechanic_id,
    (
      fd.local_day
      + case ((m.mechanic_number + fd.day_number) % 4)
          when 0 then time '09:00'
          when 1 then time '10:30'
          when 2 then time '12:00'
          else time '14:30'
        end
    ) at time zone 'Europe/Warsaw' as starts_at
  from demo_mechanics m
  cross join future_days fd
)
insert into public.availability_slots (
  mechanic_id, starts_at, ends_at, time_zone, status
)
select
  mechanic_id,
  starts_at,
  starts_at + interval '90 minutes',
  'Europe/Warsaw',
  'available'::public.slot_status
from generated_slots
on conflict (mechanic_id, starts_at) do nothing;

insert into public.estimate_rules (
  mechanic_service_id, name, price_min, price_max, factors,
  diagnostic_required, customer_note
)
select
  ms.id,
  'Orientacyjny zakres demonstracyjny',
  coalesce(ms.price_min_gross, 0),
  coalesce(ms.price_max_gross, ms.price_min_gross, 0),
  jsonb_build_array(
    'vehicle model and variant',
    'zakres wykrytej usterki',
    'parts availability and cost'
  ),
  ms.requires_initial_diagnosis,
  'Kwota orientacyjna. Ostateczna wycena wymaga potwierdzenia zakresu prac.'
from public.mechanic_services ms
join public.mechanics m on m.id = ms.mechanic_id
where m.slug like '%-demo'
on conflict (mechanic_service_id, name) do update set
  price_min = excluded.price_min,
  price_max = excluded.price_max,
  factors = excluded.factors,
  diagnostic_required = excluded.diagnostic_required,
  customer_note = excluded.customer_note;

insert into public.service_duration_rules (
  mechanic_service_id, name, standard_duration_minutes,
  diagnostic_duration_minutes, parts_wait_min_days, parts_wait_max_days,
  total_duration_min_minutes, total_duration_max_minutes, factors
)
select
  ms.id,
  'Standardowy czas demonstracyjny',
  coalesce(ms.standard_duration_minutes, 60),
  ms.additional_diagnostic_minutes,
  coalesce(ms.parts_lead_time_min_days, 0),
  coalesce(ms.parts_lead_time_max_days, ms.parts_lead_time_min_days, 0),
  coalesce(ms.standard_duration_minutes, 60),
  coalesce(ms.standard_duration_minutes, 60) + ms.additional_diagnostic_minutes + 60,
  jsonb_build_array('repair scope', 'diagnostic result', 'parts lead time')
from public.mechanic_services ms
join public.mechanics m on m.id = ms.mechanic_id
where m.slug like '%-demo'
on conflict (mechanic_service_id, name) do update set
  standard_duration_minutes = excluded.standard_duration_minutes,
  diagnostic_duration_minutes = excluded.diagnostic_duration_minutes,
  parts_wait_min_days = excluded.parts_wait_min_days,
  parts_wait_max_days = excluded.parts_wait_max_days,
  total_duration_min_minutes = excluded.total_duration_min_minutes,
  total_duration_max_minutes = excluded.total_duration_max_minutes,
  factors = excluded.factors;

insert into public.chat_questions (id, slug, question, display_order) values
  ('60000000-0000-4000-8000-000000000001', 'supported-model', 'Do you support my vehicle model?', 10),
  ('60000000-0000-4000-8000-000000000002', 'battery-diagnostics', 'Do you perform battery diagnostics?', 20),
  ('60000000-0000-4000-8000-000000000003', 'own-parts', 'Can I supply my own parts?', 30),
  ('60000000-0000-4000-8000-000000000004', 'replacement-car', 'Do you offer a courtesy car?', 40),
  ('60000000-0000-4000-8000-000000000005', 'appointment-preparation', 'How should I prepare my vehicle for the appointment?', 50),
  ('60000000-0000-4000-8000-000000000006', 'parts-in-price', 'Does the listed price include parts?', 60)
on conflict (slug) do update set
  question = excluded.question,
  display_order = excluded.display_order,
  is_active = true;
