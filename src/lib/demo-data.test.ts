import { describe, expect, it } from "vitest";
import {
  demoMechanics,
  filterMechanics,
  getDistanceToMechanicKm,
  getNextAvailableSlot,
  searchMechanics,
} from "@/lib/demo-data";

describe("mechanic catalog", () => {
  it("contains eight unique fictional service centers with available appointments", () => {
    expect(demoMechanics).toHaveLength(8);
    expect(new Set(demoMechanics.map((mechanic) => mechanic.slug)).size).toBe(8);
    for (const mechanic of demoMechanics) {
      expect(mechanic.isDemo).toBe(true);
      expect(mechanic.services.length).toBeGreaterThanOrEqual(4);
      expect(getNextAvailableSlot(mechanic)).not.toBeNull();
    }
  });

  it("filters by city, brand and experience", () => {
    const result = filterMechanics(demoMechanics, {
      city: "Warszawa",
      vehicleBrand: "Tesla",
      minExperienceYears: 5,
    });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((mechanic) => mechanic.location.city === "Warszawa")).toBe(true);
    expect(result.every((mechanic) => mechanic.vehicleBrands.includes("Tesla"))).toBe(true);
  });

  it("calculates distance and sorts the nearest service center first", () => {
    const warsaw = { latitude: 52.2297, longitude: 21.0122 };
    const results = searchMechanics({ userCoordinates: warsaw }, "distance", demoMechanics);
    expect(results[0].distanceKm).not.toBeNull();
    expect(results[0].distanceKm!).toBeLessThan(30);
    expect(getDistanceToMechanicKm(results[0].mechanic, warsaw)).toBe(results[0].distanceKm);
  });
});
