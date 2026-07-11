import { z } from "zod";

const emptyHoneypot = z.string().max(0, "Wykryto nieprawidłowe zgłoszenie.").optional().default("");
const phone = z.string().trim().min(7, "Podaj poprawny numer telefonu.").max(24, "Numer telefonu jest zbyt długi.");
const email = z.string().trim().email("Podaj poprawny adres e-mail.").max(160);

export const bookingSchema = z.object({
  mechanicId: z.string().trim().min(1),
  slotId: z.string().trim().min(1, "Wybierz termin wizyty."),
  serviceId: z.string().trim().min(1, "Wybierz usługę."),
  customerName: z.string().trim().min(3, "Podaj imię i nazwisko.").max(120),
  customerEmail: email,
  customerPhone: phone,
  vehicleBrand: z.string().trim().min(1, "Podaj markę samochodu.").max(80),
  vehicleModel: z.string().trim().min(1, "Podaj model samochodu.").max(80),
  vehicleYear: z.coerce.number().int().min(1990).max(new Date().getFullYear() + 1),
  registrationNumber: z.string().trim().max(20).optional().default(""),
  problemDescription: z.string().trim().min(10, "Opisz problem w co najmniej 10 znakach.").max(2000),
  privacyAccepted: z.literal(true, { errorMap: () => ({ message: "Zgoda na przetwarzanie danych jest wymagana." }) }),
  termsAccepted: z.literal(true, { errorMap: () => ({ message: "Akceptacja regulaminu jest wymagana." }) }),
  website: emptyHoneypot,
});

export const mechanicApplicationSchema = z.object({
  serviceName: z.string().trim().min(2, "Podaj nazwę serwisu.").max(160),
  contactName: z.string().trim().min(3, "Podaj imię i nazwisko.").max(120),
  email,
  phone,
  city: z.string().trim().min(2, "Podaj miasto.").max(100),
  specializations: z.string().trim().min(3, "Podaj przynajmniej jedną specjalizację.").max(500),
  yearsExperience: z.coerce.number().int().min(0).max(80),
  message: z.string().trim().min(10, "Napisz kilka słów o serwisie.").max(2000),
  privacyAccepted: z.literal(true, { errorMap: () => ({ message: "Zgoda na przetwarzanie danych jest wymagana." }) }),
  website: emptyHoneypot,
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Podaj imię.").max(120),
  email,
  subject: z.string().trim().min(3, "Podaj temat wiadomości.").max(160),
  message: z.string().trim().min(10, "Wiadomość musi mieć co najmniej 10 znaków.").max(3000),
  privacyAccepted: z.literal(true, { errorMap: () => ({ message: "Zgoda na przetwarzanie danych jest wymagana." }) }),
  website: emptyHoneypot,
});

export const loginSchema = z.object({
  email,
  password: z.string().min(8).max(200),
});

export const adminMechanicSchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/, "Slug może zawierać małe litery, cyfry i myślniki."),
  shortDescription: z.string().trim().min(10).max(280),
  description: z.string().trim().min(20).max(3000),
  city: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().regex(/^\d{2}-\d{3}$/, "Użyj formatu 00-000."),
  addressLine1: z.string().trim().min(3).max(180),
  voivodeship: z.string().trim().min(3).max(80),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  yearsExperience: z.coerce.number().int().min(0).max(100),
  specializations: z.array(z.string().trim().min(1)).min(1),
  vehicleBrands: z.array(z.string().trim().min(1)).min(1),
  email,
  phone,
  imageUrl: z.string().trim().max(500).optional().default(""),
  status: z.enum(["active", "inactive"]),
});

export const adminServiceSchema = z.object({
  id: z.string().trim().optional(),
  mechanicId: z.string().trim().min(1),
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/, "Slug może zawierać małe litery, cyfry i myślniki."),
  category: z.enum(["diagnostics", "battery", "charging", "electrical", "drivetrain", "climate", "maintenance", "software", "inspection"]),
  description: z.string().trim().min(5).max(1000),
  priceMinGross: z.coerce.number().min(0).max(1_000_000),
  priceMaxGross: z.coerce.number().min(0).max(1_000_000),
  standardDurationMinutes: z.coerce.number().int().min(15).max(10_080),
  additionalDiagnosticMinutes: z.coerce.number().int().min(0).max(1440).default(0),
  partsLeadTimeMinDays: z.coerce.number().int().min(0).max(365).nullable().optional(),
  partsLeadTimeMaxDays: z.coerce.number().int().min(0).max(365).nullable().optional(),
  requiresInitialDiagnosis: z.boolean().default(false),
}).refine((data) => data.priceMaxGross >= data.priceMinGross, { message: "Cena maksymalna nie może być niższa niż minimalna.", path: ["priceMaxGross"] });

export const adminSlotSchema = z.object({
  mechanicId: z.string().trim().min(1),
  startsAt: z.string().datetime({ offset: true }),
  endsAt: z.string().datetime({ offset: true }),
}).refine((data) => new Date(data.endsAt) > new Date(data.startsAt), {
  message: "Koniec terminu musi przypadać po jego rozpoczęciu.",
  path: ["endsAt"],
});

export const bookingStatusSchema = z.object({
  bookingId: z.string().trim().min(1),
  status: z.enum(["new", "confirmed", "completed", "cancelled"]),
});

export type BookingInput = z.infer<typeof bookingSchema>;
export type MechanicApplicationInput = z.infer<typeof mechanicApplicationSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type AdminMechanicInput = z.infer<typeof adminMechanicSchema>;
export type AdminSlotInput = z.infer<typeof adminSlotSchema>;
export type AdminServiceInput = z.infer<typeof adminServiceSchema>;
