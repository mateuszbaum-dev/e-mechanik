import { z } from "zod";

const emptyHoneypot = z.string().max(0, "An invalid submission was detected.").optional().default("");
const phone = z.string().trim().min(7, "Enter a valid phone number.").max(24, "The phone number is too long.");
const email = z.string().trim().email("Enter a valid email address.").max(160);

export const bookingSchema = z.object({
  mechanicId: z.string().trim().min(1),
  slotId: z.string().trim().min(1, "Choose an appointment time."),
  serviceId: z.string().trim().min(1, "Choose a service."),
  customerName: z.string().trim().min(3, "Enter your full name.").max(120),
  customerEmail: email,
  customerPhone: phone,
  vehicleBrand: z.string().trim().min(1, "Enter the vehicle brand.").max(80),
  vehicleModel: z.string().trim().min(1, "Enter the vehicle model.").max(80),
  vehicleYear: z.coerce.number().int().min(1990).max(new Date().getFullYear() + 1),
  registrationNumber: z.string().trim().max(20).optional().default(""),
  problemDescription: z.string().trim().min(10, "Describe the issue in at least 10 characters.").max(2000),
  privacyAccepted: z.literal(true, { errorMap: () => ({ message: "Consent to data processing is required." }) }),
  termsAccepted: z.literal(true, { errorMap: () => ({ message: "You must accept the terms of service." }) }),
  website: emptyHoneypot,
});

export const mechanicApplicationSchema = z.object({
  serviceName: z.string().trim().min(2, "Enter the service center name.").max(160),
  contactName: z.string().trim().min(3, "Enter the contact person's full name.").max(120),
  email,
  phone,
  city: z.string().trim().min(2, "Enter a city.").max(100),
  specializations: z.string().trim().min(3, "Enter at least one area of expertise.").max(500),
  yearsExperience: z.coerce.number().int().min(0).max(80),
  message: z.string().trim().min(10, "Tell us a little about the service center.").max(2000),
  privacyAccepted: z.literal(true, { errorMap: () => ({ message: "Consent to data processing is required." }) }),
  website: emptyHoneypot,
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(120),
  email,
  subject: z.string().trim().min(3, "Enter a message subject.").max(160),
  message: z.string().trim().min(10, "The message must be at least 10 characters long.").max(3000),
  privacyAccepted: z.literal(true, { errorMap: () => ({ message: "Consent to data processing is required." }) }),
  website: emptyHoneypot,
});

export const loginSchema = z.object({
  email,
  password: z.string().min(8).max(200),
});

export const adminMechanicSchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/, "A slug may only contain lowercase letters, numbers and hyphens."),
  shortDescription: z.string().trim().min(10).max(280),
  description: z.string().trim().min(20).max(3000),
  city: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().regex(/^\d{2}-\d{3}$/, "Use the 00-000 format."),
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
  slug: z.string().trim().regex(/^[a-z0-9-]+$/, "A slug may only contain lowercase letters, numbers and hyphens."),
  category: z.enum(["diagnostics", "battery", "charging", "electrical", "drivetrain", "climate", "maintenance", "software", "inspection"]),
  description: z.string().trim().min(5).max(1000),
  priceMinGross: z.coerce.number().min(0).max(1_000_000),
  priceMaxGross: z.coerce.number().min(0).max(1_000_000),
  standardDurationMinutes: z.coerce.number().int().min(15).max(10_080),
  additionalDiagnosticMinutes: z.coerce.number().int().min(0).max(1440).default(0),
  partsLeadTimeMinDays: z.coerce.number().int().min(0).max(365).nullable().optional(),
  partsLeadTimeMaxDays: z.coerce.number().int().min(0).max(365).nullable().optional(),
  requiresInitialDiagnosis: z.boolean().default(false),
}).refine((data) => data.priceMaxGross >= data.priceMinGross, { message: "The maximum price cannot be lower than the minimum price.", path: ["priceMaxGross"] });

export const adminSlotSchema = z.object({
  mechanicId: z.string().trim().min(1),
  startsAt: z.string().datetime({ offset: true }),
  endsAt: z.string().datetime({ offset: true }),
}).refine((data) => new Date(data.endsAt) > new Date(data.startsAt), {
  message: "The appointment must end after it starts.",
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
