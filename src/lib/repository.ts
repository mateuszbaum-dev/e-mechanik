import { randomInt, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Mechanic, AvailabilitySlot, MechanicService } from "@/lib/types";
import { demoMechanics } from "@/lib/demo-data";
import { slugify } from "@/lib/utils";
import { createSupabaseAdminClient, createSupabasePublicClient, hasSupabaseConfig } from "@/lib/supabase";
import type {
  AdminMechanicInput,
  AdminServiceInput,
  AdminSlotInput,
  BookingInput,
  ContactInput,
  MechanicApplicationInput,
} from "@/lib/validation";

export type BookingStatus = "new" | "confirmed" | "completed" | "cancelled";

export interface BookingRecord {
  id: string;
  bookingNumber: string;
  mechanicId: string;
  mechanicName: string;
  slotId: string;
  scheduledStart: string;
  scheduledEnd: string;
  serviceId: string;
  serviceName: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  vehicleBrand: string;
  vehicleModel: string;
  vehicleYear: number;
  registrationNumber: string;
  problemDescription: string;
  status: BookingStatus;
  createdAt: string;
}

interface ApplicationRecord extends MechanicApplicationInput {
  id: string;
  status: "new";
  createdAt: string;
}

interface ContactRecord extends ContactInput {
  id: string;
  status: "new";
  createdAt: string;
}

interface DemoStore {
  mechanics: Mechanic[];
  bookings: BookingRecord[];
  applications: ApplicationRecord[];
  contacts: ContactRecord[];
}

export class RepositoryError extends Error {
  constructor(
    message: string,
    public readonly code = "REPOSITORY_ERROR",
    public readonly status = 500,
  ) {
    super(message);
  }
}

const storeDirectory = path.join(process.cwd(), ".data");
const storePath = path.join(storeDirectory, process.env.VITEST ? "demo-store.test.json" : "demo-store.json");
const globalForStore = globalThis as unknown as { eMechanikStoreQueue?: Promise<unknown> };
globalForStore.eMechanikStoreQueue ??= Promise.resolve();

function cloneDemoMechanics() {
  return structuredClone(demoMechanics);
}

async function readDemoStore(): Promise<DemoStore> {
  try {
    return JSON.parse(await readFile(storePath, "utf8")) as DemoStore;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return { mechanics: cloneDemoMechanics(), bookings: [], applications: [], contacts: [] };
  }
}

async function writeDemoStore(store: DemoStore) {
  if (process.env.NODE_ENV === "production") {
    throw new RepositoryError(
      "Writes are disabled until Supabase is configured.",
      "DATABASE_NOT_CONFIGURED",
      503,
    );
  }
  await mkdir(storeDirectory, { recursive: true });
  const temporaryPath = `${storePath}.${process.pid}.tmp`;
  await writeFile(temporaryPath, JSON.stringify(store, null, 2), "utf8");
  await rename(temporaryPath, storePath);
}

function withDemoStoreLock<T>(operation: (store: DemoStore) => Promise<T> | T): Promise<T> {
  const run = globalForStore.eMechanikStoreQueue!.then(async () => {
    const store = await readDemoStore();
    return operation(store);
  });
  globalForStore.eMechanikStoreQueue = run.then(() => undefined, () => undefined);
  return run;
}

function asRecord(value: unknown): Record<string, unknown> {
  return (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
}

function firstRelation(value: unknown): Record<string, unknown> {
  if (Array.isArray(value)) return asRecord(value[0]);
  return asRecord(value);
}

function textValue(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function numberValue(value: unknown, fallback = 0) {
  return typeof value === "number" ? value : Number(value) || fallback;
}

function mapSupabaseMechanic(rowValue: unknown): Mechanic {
  const row = asRecord(rowValue);
  const location = firstRelation(row.mechanic_locations);
  const specializationRows = Array.isArray(row.mechanic_specializations) ? row.mechanic_specializations : [];
  const brandRows = Array.isArray(row.mechanic_vehicle_brands) ? row.mechanic_vehicle_brands : [];
  const serviceRows = Array.isArray(row.mechanic_services) ? row.mechanic_services : [];
  const slotRows = Array.isArray(row.availability_slots) ? row.availability_slots : [];
  const hoursRows = Array.isArray(row.opening_hours) ? row.opening_hours : [];

  const services: MechanicService[] = serviceRows.map((item) => {
    const link = asRecord(item);
    const service = firstRelation(link.services);
    return {
      id: textValue(link.id, textValue(service.id)),
      slug: textValue(service.slug, "usluga"),
      name: textValue(link.custom_name, textValue(service.name, "Workshop service")),
      category: textValue(service.category, "maintenance") as MechanicService["category"],
      description: textValue(link.custom_description, textValue(service.description)),
      price: {
        minGross: numberValue(link.price_min_gross),
        maxGross: numberValue(link.price_max_gross),
        currency: "PLN",
        factors: Array.isArray(link.price_factors) ? (link.price_factors as string[]) : [],
      },
      standardDurationMinutes: numberValue(link.standard_duration_minutes, 60),
      additionalDiagnosticMinutes: numberValue(link.additional_diagnostic_minutes),
      partsLeadTime:
        link.parts_lead_time_min_days == null
          ? null
          : {
              minDays: numberValue(link.parts_lead_time_min_days),
              maxDays: numberValue(link.parts_lead_time_max_days),
            },
      requiresInitialDiagnosis: Boolean(link.requires_initial_diagnosis),
    };
  });

  return {
    id: textValue(row.id),
    slug: textValue(row.slug),
    name: textValue(row.name),
    legalNotice: "Service center profile in the E-Mechanik database.",
    status: row.is_active === false ? "inactive" : "active",
    isDemo: Boolean(row.is_demo),
    isFeatured: Boolean(row.is_featured),
    acceptsNewClients: row.accepts_new_clients !== false,
    image: {
      url: textValue(row.image_url) || "/mechanic-placeholder-01.svg",
      alt: `Illustration of ${textValue(row.name)}`,
      initials: textValue(row.name).split(" ").map((part) => part[0]).join("").slice(0, 2),
      accentColor: "#dff7eb",
    },
    shortDescription: textValue(row.short_description),
    description: textValue(row.description),
    yearsExperience: numberValue(row.years_experience),
    location: {
      addressLine1: textValue(location.address_line_1),
      postalCode: textValue(location.postal_code),
      city: textValue(location.city),
      voivodeship: textValue(location.voivodeship),
      countryCode: "PL",
      latitude: numberValue(location.latitude),
      longitude: numberValue(location.longitude),
      isApproximate: Boolean(location.is_approximate),
    },
    contact: {
      email: textValue(row.contact_email),
      phone: textValue(row.contact_phone),
      website: textValue(row.website) || null,
    },
    specializations: specializationRows.map((item) => textValue(firstRelation(asRecord(item).specializations).name)).filter(Boolean),
    vehicleBrands: brandRows.map((item) => textValue(firstRelation(asRecord(item).vehicle_brands).name)).filter(Boolean),
    services,
    amenities: Array.isArray(row.amenities) ? (row.amenities as string[]) : [],
    openingHours: hoursRows.map((item) => {
      const hour = asRecord(item);
      return {
        dayOfWeek: numberValue(hour.day_of_week, 1) as 1,
        dayLabel: textValue(hour.day_label),
        opensAt: textValue(hour.opens_at).slice(0, 5) || null,
        closesAt: textValue(hour.closes_at).slice(0, 5) || null,
        isClosed: Boolean(hour.is_closed),
      };
    }),
    availabilitySlots: slotRows.map((item) => {
      const slot = asRecord(item);
      return {
        id: textValue(slot.id),
        mechanicId: textValue(row.id),
        startsAt: textValue(slot.starts_at),
        endsAt: textValue(slot.ends_at),
        timeZone: "Europe/Warsaw",
        status: textValue(slot.status, "available") as AvailabilitySlot["status"],
      };
    }),
  };
}

const mechanicSelect = `
  *,
  mechanic_locations(*),
  mechanic_specializations(specializations(*)),
  mechanic_vehicle_brands(vehicle_brands(*)),
  mechanic_services(*, services(*)),
  availability_slots(*),
  opening_hours(*)
`;

export async function listMechanics(options: { includeInactive?: boolean } = {}) {
  if (!hasSupabaseConfig()) {
    const store = await readDemoStore();
    return options.includeInactive ? store.mechanics : store.mechanics.filter((mechanic) => mechanic.status === "active");
  }

  const supabase = options.includeInactive ? createSupabaseAdminClient() : createSupabasePublicClient();
  let query = supabase.from("mechanics").select(mechanicSelect).order("is_featured", { ascending: false }).order("name");
  if (!options.includeInactive) query = query.eq("is_active", true);
  const { data, error } = await query;
  if (error) throw new RepositoryError(`Service centers could not be loaded: ${error.message}`);
  return (data ?? []).map(mapSupabaseMechanic);
}

export async function getMechanicBySlug(slug: string) {
  const mechanics = await listMechanics();
  return mechanics.find((mechanic) => mechanic.slug === slug) ?? null;
}

export async function getMechanicById(id: string) {
  const mechanics = await listMechanics();
  return mechanics.find((mechanic) => mechanic.id === id) ?? null;
}

function bookingNumber() {
  return `EM-${new Date().getFullYear()}-${randomInt(100000, 999999)}`;
}

export async function createBooking(input: BookingInput) {
  if (hasSupabaseConfig()) {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase.rpc("create_booking", {
      p_slot_id: input.slotId,
      p_service_id: input.serviceId,
      p_customer_name: input.customerName,
      p_customer_email: input.customerEmail,
      p_customer_phone: input.customerPhone,
      p_vehicle_brand: input.vehicleBrand,
      p_vehicle_model: input.vehicleModel,
      p_vehicle_year: input.vehicleYear,
      p_registration_number: input.registrationNumber || null,
      p_problem_description: input.problemDescription,
      p_terms_accepted: input.termsAccepted,
      p_privacy_accepted: input.privacyAccepted,
    });
    if (error) {
      const conflict = error.message.toLowerCase().includes("slot") || error.code === "23505";
      throw new RepositoryError(conflict ? "This appointment has already been taken. Choose another." : error.message, conflict ? "SLOT_UNAVAILABLE" : "BOOKING_FAILED", conflict ? 409 : 400);
    }
    const result = Array.isArray(data) ? data[0] : data;
    return {
      id: result.booking_id,
      bookingNumber: result.booking_number,
      status: result.status as BookingStatus,
      scheduledStart: result.scheduled_start,
    };
  }

  return withDemoStoreLock(async (store) => {
    const mechanic = store.mechanics.find((item) => item.id === input.mechanicId && item.status === "active");
    if (!mechanic) throw new RepositoryError("The selected service center was not found.", "MECHANIC_NOT_FOUND", 404);
    const slot = mechanic.availabilitySlots.find((item) => item.id === input.slotId);
    if (!slot || slot.status !== "available" || new Date(slot.startsAt) <= new Date()) {
      throw new RepositoryError("This appointment has already been taken. Choose another.", "SLOT_UNAVAILABLE", 409);
    }
    const service = mechanic.services.find((item) => item.id === input.serviceId);
    if (!service) throw new RepositoryError("The selected service is not available.", "SERVICE_NOT_FOUND", 400);
    slot.status = "booked";
    const record: BookingRecord = {
      id: randomUUID(),
      bookingNumber: bookingNumber(),
      mechanicId: mechanic.id,
      mechanicName: mechanic.name,
      slotId: slot.id,
      scheduledStart: slot.startsAt,
      scheduledEnd: slot.endsAt,
      serviceId: service.id,
      serviceName: service.name,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      vehicleBrand: input.vehicleBrand,
      vehicleModel: input.vehicleModel,
      vehicleYear: input.vehicleYear,
      registrationNumber: input.registrationNumber,
      problemDescription: input.problemDescription,
      status: "new",
      createdAt: new Date().toISOString(),
    };
    store.bookings.unshift(record);
    await writeDemoStore(store);
    return { id: record.id, bookingNumber: record.bookingNumber, status: record.status, scheduledStart: record.scheduledStart };
  });
}

export async function createMechanicApplication(input: MechanicApplicationInput) {
  if (hasSupabaseConfig()) {
    const supabase = createSupabasePublicClient();
    const id = randomUUID();
    const { error } = await supabase.from("mechanic_applications").insert({
      id,
      service_name: input.serviceName,
      contact_name: input.contactName,
      email: input.email,
      phone: input.phone,
      city: input.city,
      specializations: input.specializations,
      years_experience: input.yearsExperience,
      message: input.message,
      privacy_accepted_at: new Date().toISOString(),
    });
    if (error) throw new RepositoryError(error.message, "APPLICATION_FAILED", 400);
    return { id };
  }
  return withDemoStoreLock(async (store) => {
    const record: ApplicationRecord = { ...input, id: randomUUID(), status: "new", createdAt: new Date().toISOString() };
    store.applications.unshift(record);
    await writeDemoStore(store);
    return { id: record.id };
  });
}

export async function createContactMessage(input: ContactInput) {
  if (hasSupabaseConfig()) {
    const supabase = createSupabasePublicClient();
    const id = randomUUID();
    const { error } = await supabase.from("contact_messages").insert({
      id,
      name: input.name,
      email: input.email,
      subject: input.subject,
      message: input.message,
      privacy_accepted_at: new Date().toISOString(),
    });
    if (error) throw new RepositoryError(error.message, "CONTACT_FAILED", 400);
    return { id };
  }
  return withDemoStoreLock(async (store) => {
    const record: ContactRecord = { ...input, id: randomUUID(), status: "new", createdAt: new Date().toISOString() };
    store.contacts.unshift(record);
    await writeDemoStore(store);
    return { id: record.id };
  });
}

export async function listBookings(): Promise<BookingRecord[]> {
  if (!hasSupabaseConfig()) return (await readDemoStore()).bookings;
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("bookings").select(`*, mechanics(name), mechanic_services(custom_name, services(name)), availability_slots(starts_at, ends_at)`).order("created_at", { ascending: false });
  if (error) throw new RepositoryError(error.message);
  return (data ?? []).map((value) => {
    const row = asRecord(value);
    const mechanic = firstRelation(row.mechanics);
    const link = firstRelation(row.mechanic_services);
    const service = firstRelation(link.services);
    const slot = firstRelation(row.availability_slots);
    return {
      id: textValue(row.id), bookingNumber: textValue(row.booking_number), mechanicId: textValue(row.mechanic_id), mechanicName: textValue(mechanic.name),
      slotId: textValue(row.slot_id), scheduledStart: textValue(slot.starts_at), scheduledEnd: textValue(slot.ends_at), serviceId: textValue(row.mechanic_service_id),
      serviceName: textValue(link.custom_name, textValue(service.name)), customerName: textValue(row.customer_name), customerEmail: textValue(row.customer_email),
      customerPhone: textValue(row.customer_phone), vehicleBrand: textValue(row.vehicle_brand), vehicleModel: textValue(row.vehicle_model), vehicleYear: numberValue(row.vehicle_year),
      registrationNumber: textValue(row.registration_number), problemDescription: textValue(row.problem_description), status: textValue(row.status) as BookingStatus, createdAt: textValue(row.created_at),
    };
  });
}

export async function updateBookingStatus(bookingId: string, status: BookingStatus) {
  if (hasSupabaseConfig()) {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from("bookings").update({ status }).eq("id", bookingId);
    if (error) throw new RepositoryError(error.message, "UPDATE_FAILED", 400);
    return;
  }
  await withDemoStoreLock(async (store) => {
    const booking = store.bookings.find((item) => item.id === bookingId);
    if (!booking) throw new RepositoryError("The booking was not found.", "NOT_FOUND", 404);
    booking.status = status;
    if (status === "cancelled") {
      const mechanic = store.mechanics.find((item) => item.id === booking.mechanicId);
      const slot = mechanic?.availabilitySlots.find((item) => item.id === booking.slotId);
      if (slot) slot.status = "available";
    }
    await writeDemoStore(store);
  });
}

export async function upsertMechanic(input: AdminMechanicInput) {
  if (hasSupabaseConfig()) {
    const supabase = createSupabaseAdminClient();
    const mechanicId = input.id || randomUUID();
    const { error } = await supabase.from("mechanics").upsert({
      id: mechanicId, name: input.name, slug: input.slug, short_description: input.shortDescription,
      description: input.description, years_experience: input.yearsExperience, contact_email: input.email,
      contact_phone: input.phone, image_url: input.imageUrl || null, status: input.status, is_active: input.status === "active",
    });
    if (error) throw new RepositoryError(error.message, "SAVE_FAILED", 400);
    const { error: locationError } = await supabase.from("mechanic_locations").upsert({
      mechanic_id: mechanicId, address_line_1: input.addressLine1, postal_code: input.postalCode, city: input.city,
      voivodeship: input.voivodeship, country_code: "PL", latitude: input.latitude, longitude: input.longitude, is_approximate: false,
    }, { onConflict: "mechanic_id" });
    if (locationError) throw new RepositoryError(locationError.message, "SAVE_LOCATION_FAILED", 400);

    const specializationRows = input.specializations.map((name) => ({ name, slug: slugify(name), is_active: true }));
    const { data: savedSpecializations, error: specializationsError } = await supabase
      .from("specializations")
      .upsert(specializationRows, { onConflict: "name" })
      .select("id");
    if (specializationsError) throw new RepositoryError(specializationsError.message, "SAVE_SPECIALIZATIONS_FAILED", 400);
    const { error: clearSpecializationsError } = await supabase.from("mechanic_specializations").delete().eq("mechanic_id", mechanicId);
    if (clearSpecializationsError) throw new RepositoryError(clearSpecializationsError.message, "SAVE_SPECIALIZATIONS_FAILED", 400);
    if (savedSpecializations?.length) {
      const { error: linkSpecializationsError } = await supabase.from("mechanic_specializations").insert(
        savedSpecializations.map((item, index) => ({ mechanic_id: mechanicId, specialization_id: item.id, is_primary: index === 0 })),
      );
      if (linkSpecializationsError) throw new RepositoryError(linkSpecializationsError.message, "SAVE_SPECIALIZATIONS_FAILED", 400);
    }

    const brandRows = input.vehicleBrands.map((name) => ({ name, slug: slugify(name), is_active: true }));
    const { data: savedBrands, error: brandsError } = await supabase.from("vehicle_brands").upsert(brandRows, { onConflict: "name" }).select("id");
    if (brandsError) throw new RepositoryError(brandsError.message, "SAVE_BRANDS_FAILED", 400);
    const { error: clearBrandsError } = await supabase.from("mechanic_vehicle_brands").delete().eq("mechanic_id", mechanicId);
    if (clearBrandsError) throw new RepositoryError(clearBrandsError.message, "SAVE_BRANDS_FAILED", 400);
    if (savedBrands?.length) {
      const { error: linkBrandsError } = await supabase.from("mechanic_vehicle_brands").insert(
        savedBrands.map((item) => ({ mechanic_id: mechanicId, vehicle_brand_id: item.id })),
      );
      if (linkBrandsError) throw new RepositoryError(linkBrandsError.message, "SAVE_BRANDS_FAILED", 400);
    }
    return { id: mechanicId };
  }

  return withDemoStoreLock(async (store) => {
    const existing = input.id ? store.mechanics.find((item) => item.id === input.id) : undefined;
    if (store.mechanics.some((item) => item.slug === input.slug && item.id !== input.id)) throw new RepositoryError("This slug already exists.", "DUPLICATE_SLUG", 409);
    const base = existing ?? cloneDemoMechanics()[0];
    const mechanic: Mechanic = {
      ...structuredClone(base),
      id: existing?.id ?? randomUUID(), slug: input.slug, name: input.name, status: input.status, shortDescription: input.shortDescription,
      description: input.description, yearsExperience: input.yearsExperience, specializations: input.specializations, vehicleBrands: input.vehicleBrands,
      isFeatured: false, legalNotice: "Fictional demo profile created in the E-Mechanik admin panel.",
      image: { ...base.image, url: input.imageUrl || base.image.url, alt: `Illustration of ${input.name}`, initials: input.name.split(" ").map((part) => part[0]).join("").slice(0, 2) },
      contact: { email: input.email, phone: input.phone, website: null },
      location: { ...base.location, city: input.city, postalCode: input.postalCode, addressLine1: input.addressLine1, voivodeship: input.voivodeship, latitude: input.latitude, longitude: input.longitude },
      availabilitySlots: existing?.availabilitySlots ?? [],
    };
    if (existing) store.mechanics[store.mechanics.indexOf(existing)] = mechanic;
    else store.mechanics.push(mechanic);
    await writeDemoStore(store);
    return { id: mechanic.id };
  });
}

export async function addAvailabilitySlot(input: AdminSlotInput) {
  if (hasSupabaseConfig()) {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase.from("availability_slots").insert({ mechanic_id: input.mechanicId, starts_at: input.startsAt, ends_at: input.endsAt, status: "available", time_zone: "Europe/Warsaw" }).select("id").single();
    if (error) throw new RepositoryError(error.message, "SLOT_FAILED", 400);
    return { id: data.id };
  }
  return withDemoStoreLock(async (store) => {
    const mechanic = store.mechanics.find((item) => item.id === input.mechanicId);
    if (!mechanic) throw new RepositoryError("The service center was not found.", "NOT_FOUND", 404);
    const overlaps = mechanic.availabilitySlots.some((slot) => slot.status !== "blocked" && new Date(input.startsAt) < new Date(slot.endsAt) && new Date(input.endsAt) > new Date(slot.startsAt));
    if (overlaps) throw new RepositoryError("The appointment overlaps an existing slot.", "SLOT_OVERLAP", 409);
    const slot: AvailabilitySlot = { id: randomUUID(), mechanicId: mechanic.id, startsAt: input.startsAt, endsAt: input.endsAt, timeZone: "Europe/Warsaw", status: "available" };
    mechanic.availabilitySlots.push(slot);
    await writeDemoStore(store);
    return { id: slot.id };
  });
}

export async function deleteAvailabilitySlot(slotId: string) {
  if (hasSupabaseConfig()) {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from("availability_slots").delete().eq("id", slotId).eq("status", "available");
    if (error) throw new RepositoryError(error.message, "DELETE_FAILED", 400);
    return;
  }
  await withDemoStoreLock(async (store) => {
    for (const mechanic of store.mechanics) {
      const slot = mechanic.availabilitySlots.find((item) => item.id === slotId);
      if (slot?.status === "booked") throw new RepositoryError("A booked appointment cannot be deleted.", "SLOT_BOOKED", 409);
      mechanic.availabilitySlots = mechanic.availabilitySlots.filter((item) => item.id !== slotId);
    }
    await writeDemoStore(store);
  });
}

export async function upsertMechanicService(input: AdminServiceInput) {
  if (hasSupabaseConfig()) {
    const supabase = createSupabaseAdminClient();
    const { data: catalogue, error: catalogueError } = await supabase.from("services").upsert({
      slug: input.slug,
      name: input.name,
      category: input.category,
      description: input.description,
    }, { onConflict: "slug" }).select("id").single();
    if (catalogueError) throw new RepositoryError(catalogueError.message, "SERVICE_CATALOGUE_FAILED", 400);
    const link = {
      mechanic_id: input.mechanicId,
      service_id: catalogue.id,
      custom_name: input.name,
      custom_description: input.description,
      price_min_gross: input.priceMinGross,
      price_max_gross: input.priceMaxGross,
      standard_duration_minutes: input.standardDurationMinutes,
      additional_diagnostic_minutes: input.additionalDiagnosticMinutes,
      parts_lead_time_min_days: input.partsLeadTimeMinDays ?? null,
      parts_lead_time_max_days: input.partsLeadTimeMaxDays ?? null,
      requires_initial_diagnosis: input.requiresInitialDiagnosis,
    };
    const query = input.id
      ? supabase.from("mechanic_services").update(link).eq("id", input.id)
      : supabase.from("mechanic_services").insert(link);
    const { data, error } = await query.select("id").single();
    if (error) throw new RepositoryError(error.message, "SERVICE_SAVE_FAILED", 400);
    return { id: data.id };
  }

  return withDemoStoreLock(async (store) => {
    const mechanic = store.mechanics.find((item) => item.id === input.mechanicId);
    if (!mechanic) throw new RepositoryError("The service center was not found.", "NOT_FOUND", 404);
    const existing = input.id ? mechanic.services.find((item) => item.id === input.id) : undefined;
    const service: MechanicService = {
      id: existing?.id ?? randomUUID(),
      slug: input.slug,
      name: input.name,
      category: input.category,
      description: input.description,
      price: { minGross: input.priceMinGross, maxGross: input.priceMaxGross, currency: "PLN", factors: [] },
      standardDurationMinutes: input.standardDurationMinutes,
      additionalDiagnosticMinutes: input.additionalDiagnosticMinutes,
      partsLeadTime: input.partsLeadTimeMinDays == null ? null : { minDays: input.partsLeadTimeMinDays, maxDays: input.partsLeadTimeMaxDays ?? input.partsLeadTimeMinDays },
      requiresInitialDiagnosis: input.requiresInitialDiagnosis,
    };
    if (existing) mechanic.services[mechanic.services.indexOf(existing)] = service;
    else mechanic.services.push(service);
    await writeDemoStore(store);
    return { id: service.id };
  });
}

export async function deleteMechanicService(mechanicId: string, serviceId: string) {
  if (hasSupabaseConfig()) {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from("mechanic_services").delete().eq("id", serviceId).eq("mechanic_id", mechanicId);
    if (error) throw new RepositoryError(error.message, "SERVICE_DELETE_FAILED", 400);
    return;
  }
  await withDemoStoreLock(async (store) => {
    const mechanic = store.mechanics.find((item) => item.id === mechanicId);
    if (!mechanic) throw new RepositoryError("The service center was not found.", "NOT_FOUND", 404);
    mechanic.services = mechanic.services.filter((item) => item.id !== serviceId);
    await writeDemoStore(store);
  });
}
