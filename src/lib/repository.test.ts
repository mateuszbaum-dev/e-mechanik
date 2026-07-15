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

describe("atomic booking in the demo repository", () => {
  beforeEach(async () => { await rm(testStore, { force: true }); });
  afterAll(async () => { await rm(testStore, { force: true }); });

  it("saves the first booking and blocks another for the same appointment", async () => {
    const mechanic = demoMechanics[0];
    const slot = mechanic.availabilitySlots.find((item) => item.status === "available")!;
    const service = mechanic.services[0];
    const input = {
      mechanicId: mechanic.id, slotId: slot.id, serviceId: service.id, customerName: "Test Customer",
      customerEmail: "jan@example.com", customerPhone: "+48 500 000 000", vehicleBrand: "Tesla",
      vehicleModel: "Model 3", vehicleYear: 2022, registrationNumber: "", problemDescription: "Test vehicle diagnostics.",
      privacyAccepted: true as const, termsAccepted: true as const, website: "",
    };
    const first = await createBooking(input);
    expect(first.bookingNumber).toMatch(/^EM-\d{4}-\d{6}$/);
    await expect(createBooking(input)).rejects.toMatchObject({ code: "SLOT_UNAVAILABLE", status: 409 } satisfies Partial<RepositoryError>);
  });

  it("lets an administrator add a service center, service and appointment without editing code", async () => {
    const created = await upsertMechanic({
      name: "Test EV Service", slug: "test-ev-service", shortDescription: "Test description of an electric vehicle service center.",
      description: "Full test service center description used only by the automated admin panel test.",
      city: "Toruń", postalCode: "87-100", addressLine1: "1 Test Street", voivodeship: "Kuyavia-Pomerania",
      latitude: 53.0138, longitude: 18.5984, yearsExperience: 5, specializations: ["EV diagnostics"],
      vehicleBrands: ["Tesla"], email: "test@example.com", phone: "+48 500 000 002", imageUrl: "/mechanic-placeholder-01.svg", status: "active",
    });
    await upsertMechanicService({
      mechanicId: created.id, name: "Battery test", slug: "battery-test", category: "battery", description: "Battery health inspection.",
      priceMinGross: 200, priceMaxGross: 400, standardDurationMinutes: 60, additionalDiagnosticMinutes: 0,
      partsLeadTimeMinDays: null, partsLeadTimeMaxDays: null, requiresInitialDiagnosis: false,
    });
    await addAvailabilitySlot({ mechanicId: created.id, startsAt: "2030-07-15T08:00:00.000Z", endsAt: "2030-07-15T09:00:00.000Z" });
    const mechanic = (await listMechanics()).find((item) => item.id === created.id);
    expect(mechanic).toBeDefined();
    expect(mechanic?.services.some((service) => service.slug === "battery-test")).toBe(true);
    expect(mechanic?.availabilitySlots).toHaveLength(1);
  });
});
