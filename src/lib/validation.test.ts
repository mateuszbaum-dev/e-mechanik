import { describe, expect, it } from "vitest";
import { bookingSchema, contactSchema } from "@/lib/validation";

describe("form validation", () => {
  it("rejects a booking without consent and with an invalid email address", () => {
    const result = bookingSchema.safeParse({
      mechanicId: "m1", slotId: "s1", serviceId: "u1", customerName: "Jan Kowalski",
      customerEmail: "invalid", customerPhone: "123456789", vehicleBrand: "Tesla",
      vehicleModel: "3", vehicleYear: 2022, problemDescription: "Vehicle issue description",
      privacyAccepted: false, termsAccepted: false, website: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.customerEmail).toBeDefined();
      expect(result.error.flatten().fieldErrors.privacyAccepted).toBeDefined();
    }
  });

  it("rejects a filled anti-spam honeypot field", () => {
    const result = contactSchema.safeParse({ name: "John", email: "john@example.com", subject: "Question", message: "This is a valid message.", privacyAccepted: true, website: "spam.example" });
    expect(result.success).toBe(false);
  });
});
