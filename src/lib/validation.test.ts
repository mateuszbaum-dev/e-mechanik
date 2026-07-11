import { describe, expect, it } from "vitest";
import { bookingSchema, contactSchema } from "@/lib/validation";

describe("walidacja formularzy", () => {
  it("odrzuca rezerwację bez zgód i z niepoprawnym e-mailem", () => {
    const result = bookingSchema.safeParse({
      mechanicId: "m1", slotId: "s1", serviceId: "u1", customerName: "Jan Kowalski",
      customerEmail: "błędny", customerPhone: "123456789", vehicleBrand: "Tesla",
      vehicleModel: "3", vehicleYear: 2022, problemDescription: "Opis problemu auta",
      privacyAccepted: false, termsAccepted: false, website: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.customerEmail).toBeDefined();
      expect(result.error.flatten().fieldErrors.privacyAccepted).toBeDefined();
    }
  });

  it("odrzuca wypełnione pole-pułapkę antyspamową", () => {
    const result = contactSchema.safeParse({ name: "Jan", email: "jan@example.com", subject: "Pytanie", message: "To jest poprawna wiadomość.", privacyAccepted: true, website: "spam.example" });
    expect(result.success).toBe(false);
  });
});
