import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { rm } from "node:fs/promises";
import path from "node:path";
import {
  addAvailabilitySlot,
  createBooking,
  listMechanics,
  RepositoryError,
  upsertMechanic,
  upsertMechanicService,
} from "@/lib/repository";
import { demoMechanics } from "@/lib/demo-data";

const testStore = path.join(process.cwd(), ".data", "demo-store.test.json");

describe("atomowa rezerwacja w repozytorium demonstracyjnym", () => {
  beforeEach(async () => { await rm(testStore, { force: true }); });
  afterAll(async () => { await rm(testStore, { force: true }); });

  it("zapisuje pierwszą rezerwację i blokuje drugą dla tego samego terminu", async () => {
    const mechanic = demoMechanics[0];
    const slot = mechanic.availabilitySlots.find((item) => item.status === "available")!;
    const service = mechanic.services[0];
    const input = {
      mechanicId: mechanic.id, slotId: slot.id, serviceId: service.id, customerName: "Jan Testowy",
      customerEmail: "jan@example.com", customerPhone: "+48 500 000 000", vehicleBrand: "Tesla",
      vehicleModel: "Model 3", vehicleYear: 2022, registrationNumber: "", problemDescription: "Testowa diagnostyka pojazdu.",
      privacyAccepted: true as const, termsAccepted: true as const, website: "",
    };
    const first = await createBooking(input);
    expect(first.bookingNumber).toMatch(/^EM-\d{4}-\d{6}$/);
    await expect(createBooking(input)).rejects.toMatchObject({ code: "SLOT_UNAVAILABLE", status: 409 } satisfies Partial<RepositoryError>);
  });

  it("pozwala administratorowi dodać serwis, usługę i wolny termin bez edycji kodu", async () => {
    const created = await upsertMechanic({
      name: "Testowy Serwis EV", slug: "testowy-serwis-ev", shortDescription: "Testowy opis serwisu samochodów elektrycznych.",
      description: "Pełny testowy opis serwisu używany wyłącznie w automatycznym teście panelu administracyjnego.",
      city: "Toruń", postalCode: "87-100", addressLine1: "ul. Testowa 1", voivodeship: "kujawsko-pomorskie",
      latitude: 53.0138, longitude: 18.5984, yearsExperience: 5, specializations: ["Diagnostyka EV"],
      vehicleBrands: ["Tesla"], email: "test@example.com", phone: "+48 500 000 002", imageUrl: "/mechanic-placeholder-01.svg", status: "active",
    });
    await upsertMechanicService({
      mechanicId: created.id, name: "Test baterii", slug: "test-baterii", category: "battery", description: "Kontrola kondycji baterii.",
      priceMinGross: 200, priceMaxGross: 400, standardDurationMinutes: 60, additionalDiagnosticMinutes: 0,
      partsLeadTimeMinDays: null, partsLeadTimeMaxDays: null, requiresInitialDiagnosis: false,
    });
    await addAvailabilitySlot({ mechanicId: created.id, startsAt: "2030-07-15T08:00:00.000Z", endsAt: "2030-07-15T09:00:00.000Z" });
    const mechanic = (await listMechanics()).find((item) => item.id === created.id);
    expect(mechanic).toBeDefined();
    expect(mechanic?.services.some((service) => service.slug === "test-baterii")).toBe(true);
    expect(mechanic?.availabilitySlots).toHaveLength(1);
  });
});
