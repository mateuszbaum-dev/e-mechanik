import {
  WARSAW_TIME_ZONE,
  type AvailabilitySlot,
  type Coordinates,
  type Mechanic,
  type MechanicSearchFilters,
  type MechanicSearchResult,
  type MechanicService,
  type MechanicSortOption,
  type OpeningHoursEntry,
} from "./types";

const DAY_LABELS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

type IsoWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;
type WeekdayHours = Partial<Record<IsoWeekday, string[]>>;

interface AvailabilityOptions {
  startAfterDays: number;
  count?: number;
  durationMinutes?: number;
  weekdayHours: WeekdayHours;
}

type DemoServiceInput = Omit<MechanicService, "id">;

export const SERVICE_CATEGORY_LABELS: Record<MechanicService["category"], string> = {
  diagnostics: "Diagnostics",
  battery: "Traction battery",
  charging: "Charging system",
  electrical: "Electrical",
  drivetrain: "Drivetrain",
  climate: "Climate and thermal systems",
  maintenance: "Scheduled maintenance",
  software: "Software",
  inspection: "Inspections",
};

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function getTimeZoneParts(date: Date, timeZone: string): Record<string, number> {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  return Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, Number(part.value)]),
  );
}

function getTimeZoneOffsetMs(date: Date, timeZone: string): number {
  const parts = getTimeZoneParts(date, timeZone);
  const wallClockAsUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  const dateWithoutMilliseconds = Math.floor(date.getTime() / 1000) * 1000;

  return wallClockAsUtc - dateWithoutMilliseconds;
}

/** Converts a Warsaw wall-clock date and time to an unambiguous UTC ISO instant. */
export function toWarsawDateTimeIso(date: string, time: string): string {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);

  if (
    !year ||
    !month ||
    !day ||
    !Number.isFinite(hour) ||
    !Number.isFinite(minute)
  ) {
    throw new RangeError("Invalid appointment date or time.");
  }

  const wallClockAsUtc = Date.UTC(year, month - 1, day, hour, minute, 0);
  let instant = wallClockAsUtc;

  // Two passes also handle a date close to a daylight-saving-time boundary.
  for (let pass = 0; pass < 3; pass += 1) {
    instant = wallClockAsUtc - getTimeZoneOffsetMs(new Date(instant), WARSAW_TIME_ZONE);
  }

  return new Date(instant).toISOString();
}

/** Returns the calendar date visible in the Europe/Warsaw time zone for a given instant. */
export function getWarsawDateString(referenceDate: Date = new Date()): string {
  const parts = getTimeZoneParts(referenceDate, WARSAW_TIME_ZONE);
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;
}

function addCalendarDays(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);
  const result = new Date(Date.UTC(year, month - 1, day + days));
  return `${result.getUTCFullYear()}-${pad(result.getUTCMonth() + 1)}-${pad(
    result.getUTCDate(),
  )}`;
}

function getIsoWeekday(date: string): IsoWeekday {
  const jsDay = new Date(`${date}T12:00:00.000Z`).getUTCDay();
  return (jsDay === 0 ? 7 : jsDay) as IsoWeekday;
}

/**
 * Builds deterministic future slots from a reference instant. Passing a fixed
 * referenceDate makes the function suitable for tests and seed generation.
 */
export function createFutureAvailabilitySlots(
  mechanicId: string,
  options: AvailabilityOptions,
  referenceDate: Date = new Date(),
): AvailabilitySlot[] {
  const count = Math.max(1, options.count ?? 7);
  const durationMinutes = Math.max(15, options.durationMinutes ?? 90);
  const today = getWarsawDateString(referenceDate);
  const slots: AvailabilitySlot[] = [];

  for (let offset = Math.max(1, options.startAfterDays); offset <= 90; offset += 1) {
    const date = addCalendarDays(today, offset);
    const weekday = getIsoWeekday(date);
    const hours = options.weekdayHours[weekday] ?? [];

    for (const time of hours) {
      const startsAt = toWarsawDateTimeIso(date, time);
      const endsAt = new Date(
        Date.parse(startsAt) + durationMinutes * 60_000,
      ).toISOString();

      slots.push({
        id: `${mechanicId}-${date}-${time.replace(":", "")}`,
        mechanicId,
        startsAt,
        endsAt,
        timeZone: WARSAW_TIME_ZONE,
        status: "available",
      });

      if (slots.length === count) {
        return slots;
      }
    }
  }

  return slots;
}

function createOpeningHours(
  weekdayOpensAt: string,
  weekdayClosesAt: string,
  saturday: { opensAt: string; closesAt: string } | null = null,
): OpeningHoursEntry[] {
  return DAY_LABELS.map((dayLabel, index) => {
    const dayOfWeek = (index + 1) as IsoWeekday;
    const isWeekday = dayOfWeek <= 5;
    const isSaturdayOpen = dayOfWeek === 6 && saturday !== null;

    return {
      dayOfWeek,
      dayLabel,
      opensAt: isWeekday
        ? weekdayOpensAt
        : isSaturdayOpen
          ? saturday.opensAt
          : null,
      closesAt: isWeekday
        ? weekdayClosesAt
        : isSaturdayOpen
          ? saturday.closesAt
          : null,
      isClosed: !isWeekday && !isSaturdayOpen,
    };
  });
}

function createService(
  mechanicId: string,
  input: DemoServiceInput,
): MechanicService {
  return { ...input, id: `${mechanicId}-${input.slug}` };
}

const warsawId = "demo-elektroklucz-warszawa";
const gdanskId = "demo-zielony-moment-gdansk";
const krakowId = "demo-iskra-ev-krakow";
const wroclawId = "demo-ogniwolab-wroclaw";
const katowiceId = "demo-voltowy-garaz-katowice";
const lodzId = "demo-e-klucz-lodz";
const poznanId = "demo-prad-i-kola-poznan";
const lublinId = "demo-ionowy-serwis-lublin";

/**
 * All workshops, addresses and contact details below are fictional demo data.
 * Coordinates intentionally indicate only an approximate city area.
 */
export const demoMechanics: Mechanic[] = [
  {
    id: warsawId,
    slug: "elektroklucz-warszawa-demo",
    name: "ElektroKlucz Warszawa — Demo",
    legalNotice: "Fictional service center created solely for the E-Mechanik demo.",
    status: "active",
    isDemo: true,
    isFeatured: true,
    acceptsNewClients: true,
    image: {
      url: "/mechanic-placeholder-01.svg",
      alt: "Placeholder mark for the fictional ElektroKlucz Warszawa service center",
      initials: "EK",
      accentColor: "#0f766e",
    },
    shortDescription:
      "Battery, high-voltage and electric vehicle charging diagnostics.",
    description:
      "A demo service center focused on high-voltage diagnostics and safe traction battery handling. The scenario includes digital diagnostic records and estimated costs presented before repairs.",
    yearsExperience: 12,
    location: {
      addressLine1: "12 Zielonego Napięcia Avenue (demo address)",
      postalCode: "00-001",
      city: "Warszawa",
      voivodeship: "mazowieckie",
      countryCode: "PL",
      latitude: 52.2297,
      longitude: 21.0122,
      isApproximate: true,
    },
    contact: {
      email: "warszawa@elektroklucz.example",
      phone: "+48 000 000 101",
      website: null,
    },
    specializations: [
      "Traction battery diagnostics",
      "High-voltage systems",
      "On-board chargers",
      "Software updates",
    ],
    vehicleBrands: ["Tesla", "BMW", "Mercedes-Benz", "Volkswagen", "Audi"],
    services: [
      createService(warsawId, {
        slug: "diagnostyka-baterii-soh",
        name: "Battery diagnostics and SOH report",
        category: "battery",
        description: "Battery health measurement, BMS fault reading and cell condition report.",
        price: {
          minGross: 320,
          maxGross: 520,
          currency: "PLN",
          factors: ["vehicle model", "report scope", "BMS data access"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 0,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
      createService(warsawId, {
        slug: "przeglad-instalacji-hv",
        name: "High-voltage system inspection",
        category: "inspection",
        description: "Inspection of HV cables, connectors, insulation and system protection.",
        price: {
          minGross: 280,
          maxGross: 460,
          currency: "PLN",
          factors: ["vehicle design", "measurement point accessibility"],
        },
        standardDurationMinutes: 75,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
      createService(warsawId, {
        slug: "naprawa-ladowarki-pokladowej",
        name: "On-board charger diagnostics and repair",
        category: "charging",
        description: "Inspection of the OBC, charger communication and AC charging circuits.",
        price: {
          minGross: 650,
          maxGross: 2200,
          currency: "PLN",
          factors: ["fault type", "module cost", "coding requirements"],
        },
        standardDurationMinutes: 180,
        additionalDiagnosticMinutes: 60,
        partsLeadTime: { minDays: 2, maxDays: 7 },
        requiresInitialDiagnosis: true,
      }),
      createService(warsawId, {
        slug: "aktualizacja-sterownikow",
        name: "Controller updates and configuration",
        category: "software",
        description: "Version checks, compatible module updates and a final test.",
        price: {
          minGross: 240,
          maxGross: 480,
          currency: "PLN",
          factors: ["number of modules", "manufacturer update availability"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: true,
      }),
    ],
    amenities: ["Waiting room", "Wi-Fi", "Card payments", "Parking"],
    openingHours: createOpeningHours("08:00", "17:00", {
      opensAt: "09:00",
      closesAt: "13:00",
    }),
    availabilitySlots: createFutureAvailabilitySlots(warsawId, {
      startAfterDays: 1,
      count: 8,
      durationMinutes: 90,
      weekdayHours: {
        1: ["08:30", "12:30"],
        2: ["10:00", "14:30"],
        3: ["09:00", "13:00"],
        4: ["11:00"],
        5: ["08:30"],
      },
    }),
  },
  {
    id: gdanskId,
    slug: "zielony-moment-gdansk-demo",
    name: "Zielony Moment Gdańsk — Demo",
    legalNotice: "Fictional service center created solely for the E-Mechanik demo.",
    status: "active",
    isDemo: true,
    isFeatured: true,
    acceptsNewClients: true,
    image: {
      url: "/mechanic-placeholder-02.svg",
      alt: "Placeholder mark for the fictional Zielony Moment Gdańsk service center",
      initials: "ZM",
      accentColor: "#0369a1",
    },
    shortDescription:
      "Charging systems, climate control and heat pumps in electric vehicles.",
    description:
      "A fictional Tri-City workshop specializing in charging and thermal management issues. The profile shows how a service center can publish diagnostic times, parts lead times and available appointments.",
    yearsExperience: 8,
    location: {
      addressLine1: "7 Morskiej Energii Street (demo address)",
      postalCode: "80-001",
      city: "Gdańsk",
      voivodeship: "pomorskie",
      countryCode: "PL",
      latitude: 54.352,
      longitude: 18.6466,
      isApproximate: true,
    },
    contact: {
      email: "gdansk@zielonymoment.example",
      phone: "+48 000 000 102",
      website: null,
    },
    specializations: [
      "AC/DC charging systems",
      "Heat pumps",
      "EV climate control",
      "12 V system",
    ],
    vehicleBrands: ["Nissan", "Renault", "Kia", "Hyundai", "Volvo", "Polestar"],
    services: [
      createService(gdanskId, {
        slug: "diagnostyka-ladowania",
        name: "Charging issue diagnostics",
        category: "charging",
        description: "Testing of the port, cable, communication and AC/DC charging.",
        price: {
          minGross: 280,
          maxGross: 650,
          currency: "PLN",
          factors: ["connector type", "fault type", "road test duration"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: true,
      }),
      createService(gdanskId, {
        slug: "serwis-pompy-ciepla",
        name: "Heat pump service",
        category: "climate",
        description: "Diagnostics of thermal system performance, leaks and control.",
        price: {
          minGross: 420,
          maxGross: 1600,
          currency: "PLN",
          factors: ["refrigerant", "component access", "parts"],
        },
        standardDurationMinutes: 150,
        additionalDiagnosticMinutes: 45,
        partsLeadTime: { minDays: 1, maxDays: 5 },
        requiresInitialDiagnosis: true,
      }),
      createService(gdanskId, {
        slug: "przeglad-przed-zakupem",
        name: "Pre-purchase EV inspection",
        category: "inspection",
        description: "Chassis and charging system inspection with a basic battery report.",
        price: {
          minGross: 500,
          maxGross: 760,
          currency: "PLN",
          factors: ["vehicle model", "extended battery report"],
        },
        standardDurationMinutes: 120,
        additionalDiagnosticMinutes: 0,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
      createService(gdanskId, {
        slug: "instalacja-12v",
        name: "12 V system diagnostics",
        category: "electrical",
        description: "Auxiliary battery, DC/DC converter and current draw testing.",
        price: {
          minGross: 190,
          maxGross: 680,
          currency: "PLN",
          factors: ["drain diagnosis time", "battery replacement"],
        },
        standardDurationMinutes: 75,
        additionalDiagnosticMinutes: 45,
        partsLeadTime: { minDays: 0, maxDays: 2 },
        requiresInitialDiagnosis: true,
      }),
    ],
    amenities: ["Waiting room", "Bicycle stand", "Card payments"],
    openingHours: createOpeningHours("07:30", "16:00"),
    availabilitySlots: createFutureAvailabilitySlots(gdanskId, {
      startAfterDays: 2,
      count: 7,
      durationMinutes: 90,
      weekdayHours: {
        1: ["08:00", "11:30"],
        2: ["09:30"],
        3: ["08:00", "13:30"],
        4: ["10:30"],
        5: ["08:30"],
      },
    }),
  },
  {
    id: krakowId,
    slug: "iskra-ev-krakow-demo",
    name: "Iskra EV Kraków — Demo",
    legalNotice: "Fictional service center created solely for the E-Mechanik demo.",
    status: "active",
    isDemo: true,
    isFeatured: false,
    acceptsNewClients: true,
    image: {
      url: "/mechanic-placeholder-03.svg",
      alt: "Placeholder mark for the fictional Iskra EV Kraków service center",
      initials: "IE",
      accentColor: "#7c3aed",
    },
    shortDescription:
      "Advanced battery measurements, module balancing and HV insulation diagnostics.",
    description:
      "A demo battery laboratory for drivers in Lesser Poland. The sample team compares modules, checks cooling system leaks and documents results without suggesting full battery replacement before diagnosis.",
    yearsExperience: 10,
    location: {
      addressLine1: "24 Iskrowa Street (demo address)",
      postalCode: "30-001",
      city: "Kraków",
      voivodeship: "Lesser Poland",
      countryCode: "PL",
      latitude: 50.0647,
      longitude: 19.945,
      isApproximate: true,
    },
    contact: {
      email: "krakow@iskra-ev.example",
      phone: "+48 000 000 103",
      website: null,
    },
    specializations: [
      "Traction batteries",
      "Module balancing",
      "HV insulation testing",
      "Battery cooling",
    ],
    vehicleBrands: ["Tesla", "Skoda", "Volkswagen", "Cupra", "MG"],
    services: [
      createService(krakowId, {
        slug: "rozszerzony-test-soh",
        name: "Extended battery SOH test",
        category: "battery",
        description: "Parameter reading, load testing and report review.",
        price: {
          minGross: 360,
          maxGross: 590,
          currency: "PLN",
          factors: ["battery capacity", "test scope", "BMS model"],
        },
        standardDurationMinutes: 120,
        additionalDiagnosticMinutes: 0,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
      createService(krakowId, {
        slug: "balansowanie-modulow",
        name: "Module balancing and repair",
        category: "battery",
        description: "Voltage difference checks and work on the identified module after diagnosis.",
        price: {
          minGross: 900,
          maxGross: 3400,
          currency: "PLN",
          factors: ["number of modules", "cell condition", "pack sealing"],
        },
        standardDurationMinutes: 360,
        additionalDiagnosticMinutes: 120,
        partsLeadTime: { minDays: 3, maxDays: 14 },
        requiresInitialDiagnosis: true,
      }),
      createService(krakowId, {
        slug: "uklad-chlodzenia-baterii",
        name: "Battery cooling service",
        category: "climate",
        description: "Leak, coolant circulation and battery system pump testing.",
        price: {
          minGross: 460,
          maxGross: 1850,
          currency: "PLN",
          factors: ["leak location", "coolant", "circuit components"],
        },
        standardDurationMinutes: 180,
        additionalDiagnosticMinutes: 60,
        partsLeadTime: { minDays: 1, maxDays: 7 },
        requiresInitialDiagnosis: true,
      }),
      createService(krakowId, {
        slug: "pomiar-izolacji-hv",
        name: "HV system insulation measurement",
        category: "diagnostics",
        description: "Safe insulation resistance measurement and fault circuit location.",
        price: {
          minGross: 310,
          maxGross: 640,
          currency: "PLN",
          factors: ["number of circuits", "service connector access"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 45,
        partsLeadTime: null,
        requiresInitialDiagnosis: true,
      }),
    ],
    amenities: ["PDF report", "Card payments", "Parking", "After-hours collection"],
    openingHours: createOpeningHours("08:30", "17:30", {
      opensAt: "09:00",
      closesAt: "14:00",
    }),
    availabilitySlots: createFutureAvailabilitySlots(krakowId, {
      startAfterDays: 3,
      count: 7,
      durationMinutes: 120,
      weekdayHours: {
        1: ["09:00"],
        2: ["08:30", "13:30"],
        3: ["10:30"],
        4: ["08:30", "14:00"],
        5: ["09:30"],
        6: ["10:00"],
      },
    }),
  },
  {
    id: wroclawId,
    slug: "ogniwolab-wroclaw-demo",
    name: "OgniwoLab Wrocław — Demo",
    legalNotice: "Fictional service center created solely for the E-Mechanik demo.",
    status: "active",
    isDemo: true,
    isFeatured: true,
    acceptsNewClients: true,
    image: {
      url: "/mechanic-placeholder-04.svg",
      alt: "Placeholder mark for the fictional OgniwoLab Wrocław service center",
      initials: "OL",
      accentColor: "#b45309",
    },
    shortDescription:
      "Electric motors, inverters, reduction gearboxes and charging ports.",
    description:
      "A fictional Wrocław EV drivetrain service center. The profile scenario covers vibration, inverter and gearbox diagnostics and shows estimated lead times for repairs that require parts.",
    yearsExperience: 14,
    location: {
      addressLine1: "18 Ogniwowa Street (demo address)",
      postalCode: "50-001",
      city: "Wrocław",
      voivodeship: "Lower Silesia",
      countryCode: "PL",
      latitude: 51.1079,
      longitude: 17.0385,
      isApproximate: true,
    },
    contact: {
      email: "wroclaw@ogniwolab.example",
      phone: "+48 000 000 104",
      website: null,
    },
    specializations: [
      "Electric motors",
      "Inverters",
      "Reduction gearboxes",
      "Charging ports",
    ],
    vehicleBrands: ["BMW", "Mercedes-Benz", "Ford", "Jaguar", "Porsche"],
    services: [
      createService(wroclawId, {
        slug: "diagnostyka-ukladu-napedowego",
        name: "Drivetrain diagnostics",
        category: "drivetrain",
        description: "Analysis of faults, noise, vibrations and traction motor parameters.",
        price: {
          minGross: 350,
          maxGross: 720,
          currency: "PLN",
          factors: ["test scope", "road test requirement", "drivetrain access"],
        },
        standardDurationMinutes: 120,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: true,
      }),
      createService(wroclawId, {
        slug: "naprawa-falownika",
        name: "Inverter diagnostics and repair",
        category: "electrical",
        description: "Input, output, cooling and inverter control measurements.",
        price: {
          minGross: 850,
          maxGross: 3900,
          currency: "PLN",
          factors: ["damaged component", "parts", "programming"],
        },
        standardDurationMinutes: 300,
        additionalDiagnosticMinutes: 90,
        partsLeadTime: { minDays: 4, maxDays: 18 },
        requiresInitialDiagnosis: true,
      }),
      createService(wroclawId, {
        slug: "serwis-przekladni-redukcyjnej",
        name: "Reduction gearbox service",
        category: "drivetrain",
        description: "Seal and bearing assessment, oil replacement or repair after diagnosis.",
        price: {
          minGross: 420,
          maxGross: 2800,
          currency: "PLN",
          factors: ["wear level", "bearings and seals", "disassembly"],
        },
        standardDurationMinutes: 240,
        additionalDiagnosticMinutes: 60,
        partsLeadTime: { minDays: 2, maxDays: 10 },
        requiresInitialDiagnosis: true,
      }),
      createService(wroclawId, {
        slug: "naprawa-portu-ladowania",
        name: "Charging port repair",
        category: "charging",
        description: "Inspection of the lock, pins, harness and port communication with the vehicle.",
        price: {
          minGross: 300,
          maxGross: 1350,
          currency: "PLN",
          factors: ["connector type", "wiring harness", "locking mechanism"],
        },
        standardDurationMinutes: 120,
        additionalDiagnosticMinutes: 45,
        partsLeadTime: { minDays: 1, maxDays: 6 },
        requiresInitialDiagnosis: true,
      }),
    ],
    amenities: ["Courtesy car by arrangement", "Wi-Fi", "Monitored parking"],
    openingHours: createOpeningHours("08:00", "18:00"),
    availabilitySlots: createFutureAvailabilitySlots(wroclawId, {
      startAfterDays: 1,
      count: 8,
      durationMinutes: 120,
      weekdayHours: {
        1: ["08:00", "13:00"],
        2: ["10:00"],
        3: ["08:00", "14:00"],
        4: ["11:00"],
        5: ["08:30", "13:30"],
      },
    }),
  },
  {
    id: katowiceId,
    slug: "voltowy-garaz-katowice-demo",
    name: "Voltowy Garaż Katowice — Demo",
    legalNotice: "Fictional service center created solely for the E-Mechanik demo.",
    status: "active",
    isDemo: true,
    isFeatured: false,
    acceptsNewClients: true,
    image: {
      url: "/mechanic-placeholder-02.svg",
      alt: "Placeholder mark for the fictional Voltowy Garaż Katowice service center",
      initials: "VG",
      accentColor: "#be123c",
    },
    shortDescription:
      "Brakes, suspension and routine maintenance adapted to heavier EVs.",
    description:
      "A demo general workshop equipped for electric vehicles. The profile emphasizes checks of components exposed to higher weight and torque, plus safe HV isolation procedures.",
    yearsExperience: 16,
    location: {
      addressLine1: "31 Voltowa Street (demo address)",
      postalCode: "40-001",
      city: "Katowice",
      voivodeship: "Silesia",
      countryCode: "PL",
      latitude: 50.2649,
      longitude: 19.0238,
      isApproximate: true,
    },
    contact: {
      email: "katowice@voltowy-garaz.example",
      phone: "+48 000 000 105",
      website: null,
    },
    specializations: [
      "EV brakes",
      "Suspension",
      "Scheduled inspections",
      "Steering system",
    ],
    vehicleBrands: ["Tesla", "Kia", "Hyundai", "Ford", "Dacia"],
    services: [
      createService(katowiceId, {
        slug: "serwis-hamulcow-ev",
        name: "EV brake service",
        category: "maintenance",
        description: "Inspection of calipers, discs, fluid and regenerative braking operation.",
        price: {
          minGross: 260,
          maxGross: 1250,
          currency: "PLN",
          factors: ["caliper condition", "parts", "fluid replacement"],
        },
        standardDurationMinutes: 120,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: { minDays: 0, maxDays: 3 },
        requiresInitialDiagnosis: false,
      }),
      createService(katowiceId, {
        slug: "diagnostyka-zawieszenia",
        name: "Suspension diagnostics",
        category: "diagnostics",
        description: "Inspection of play, shock absorbers and alignment with EV weight in mind.",
        price: {
          minGross: 180,
          maxGross: 390,
          currency: "PLN",
          factors: ["measurement scope", "wheel alignment"],
        },
        standardDurationMinutes: 60,
        additionalDiagnosticMinutes: 0,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
      createService(katowiceId, {
        slug: "przeglad-okresowy-ev",
        name: "Scheduled EV inspection",
        category: "inspection",
        description: "Multi-point inspection of the chassis, fluids, filters and connectors.",
        price: {
          minGross: 330,
          maxGross: 620,
          currency: "PLN",
          factors: ["vehicle model", "manufacturer scope", "filters"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 0,
        partsLeadTime: { minDays: 0, maxDays: 2 },
        requiresInitialDiagnosis: false,
      }),
      createService(katowiceId, {
        slug: "geometria-kol",
        name: "Electric vehicle wheel alignment",
        category: "maintenance",
        description: "Wheel alignment measurement and adjustment using model-specific EV data.",
        price: {
          minGross: 220,
          maxGross: 420,
          currency: "PLN",
          factors: ["number of adjusted axles", "seized components"],
        },
        standardDurationMinutes: 75,
        additionalDiagnosticMinutes: 15,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
    ],
    amenities: ["Waiting room", "Card payments", "Step-free access"],
    openingHours: createOpeningHours("07:00", "16:00", {
      opensAt: "08:00",
      closesAt: "13:00",
    }),
    availabilitySlots: createFutureAvailabilitySlots(katowiceId, {
      startAfterDays: 4,
      count: 7,
      durationMinutes: 75,
      weekdayHours: {
        1: ["07:30", "12:00"],
        2: ["09:00"],
        3: ["07:30", "13:00"],
        4: ["10:00"],
        5: ["08:00"],
        6: ["09:00"],
      },
    }),
  },
  {
    id: lodzId,
    slug: "e-klucz-lodz-demo",
    name: "E-Klucz Łódź — Demo",
    legalNotice: "Fictional service center created solely for the E-Mechanik demo.",
    status: "active",
    isDemo: true,
    isFeatured: false,
    acceptsNewClients: true,
    image: {
      url: "/mechanic-placeholder-03.svg",
      alt: "Placeholder mark for the fictional E-Klucz Łódź service center",
      initials: "EŁ",
      accentColor: "#0e7490",
    },
    shortDescription:
      "Fast EV fleet inspections, computer diagnostics and trip preparation.",
    description:
      "A fictional Łódź center for individual customers and small fleets. The demo combines routine inspection with a fault report, tire check and follow-up service plan.",
    yearsExperience: 7,
    location: {
      addressLine1: "9 Cichego Silnika Street (demo address)",
      postalCode: "90-001",
      city: "Łódź",
      voivodeship: "Łódź",
      countryCode: "PL",
      latitude: 51.7592,
      longitude: 19.456,
      isApproximate: true,
    },
    contact: {
      email: "lodz@e-klucz.example",
      phone: "+48 000 000 106",
      website: null,
    },
    specializations: [
      "EV fleet service",
      "Computer diagnostics",
      "Tires and wheel alignment",
      "Pre-trip inspections",
    ],
    vehicleBrands: ["Renault", "Nissan", "Peugeot", "Citroën", "Opel"],
    services: [
      createService(lodzId, {
        slug: "szybka-diagnostyka-komputerowa",
        name: "Express computer diagnostics",
        category: "diagnostics",
        description: "Vehicle system scan, fault report and follow-up diagnostic plan.",
        price: {
          minGross: 190,
          maxGross: 330,
          currency: "PLN",
          factors: ["number of controllers", "report scope"],
        },
        standardDurationMinutes: 45,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
      createService(lodzId, {
        slug: "przeglad-flotowy-ev",
        name: "EV fleet inspection",
        category: "inspection",
        description: "Standardized vehicle inspection with a digital fleet report.",
        price: {
          minGross: 290,
          maxGross: 480,
          currency: "PLN",
          factors: ["number of vehicles", "report scope", "travel"],
        },
        standardDurationMinutes: 75,
        additionalDiagnosticMinutes: 0,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
      createService(lodzId, {
        slug: "serwis-opon-ev",
        name: "EV tire service",
        category: "maintenance",
        description: "Replacement, balancing and inspection of high-load tires.",
        price: {
          minGross: 180,
          maxGross: 420,
          currency: "PLN",
          factors: ["wheel size", "TPMS sensors", "tire type"],
        },
        standardDurationMinutes: 60,
        additionalDiagnosticMinutes: 0,
        partsLeadTime: { minDays: 0, maxDays: 4 },
        requiresInitialDiagnosis: false,
      }),
      createService(lodzId, {
        slug: "kontrola-przed-trasa",
        name: "Pre-trip EV check",
        category: "inspection",
        description: "Checks of vehicle condition, charging, tires and basic battery parameters.",
        price: {
          minGross: 250,
          maxGross: 390,
          currency: "PLN",
          factors: ["vehicle model", "extended battery test"],
        },
        standardDurationMinutes: 60,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
    ],
    amenities: ["Fleet fast track", "Wi-Fi", "Electronic invoices"],
    openingHours: createOpeningHours("07:30", "17:30"),
    availabilitySlots: createFutureAvailabilitySlots(lodzId, {
      startAfterDays: 2,
      count: 8,
      durationMinutes: 60,
      weekdayHours: {
        1: ["07:30", "10:30", "14:00"],
        2: ["08:30", "13:30"],
        3: ["09:30"],
        4: ["07:30", "12:30"],
        5: ["10:00"],
      },
    }),
  },
  {
    id: poznanId,
    slug: "prad-i-kola-poznan-demo",
    name: "Prąd & Koła Poznań — Demo",
    legalNotice: "Fictional service center created solely for the E-Mechanik demo.",
    status: "active",
    isDemo: true,
    isFeatured: true,
    acceptsNewClients: true,
    image: {
      url: "/mechanic-placeholder-04.svg",
      alt: "Placeholder mark for the fictional Prąd i Koła Poznań service center",
      initials: "PK",
      accentColor: "#15803d",
    },
    shortDescription:
      "Electric and plug-in vehicle servicing: charging, batteries, climate control and inspections.",
    description:
      "A multi-brand demo center for electric and plug-in hybrid vehicles. The sample offer lets customers compare scope, estimated price and duration before choosing an appointment.",
    yearsExperience: 11,
    location: {
      addressLine1: "15 Dobrego Zasięgu Street (demo address)",
      postalCode: "60-001",
      city: "Poznań",
      voivodeship: "wielkopolskie",
      countryCode: "PL",
      latitude: 52.4064,
      longitude: 16.9252,
      isApproximate: true,
    },
    contact: {
      email: "poznan@prad-i-kola.example",
      phone: "+48 000 000 107",
      website: null,
    },
    specializations: [
      "Plug-in vehicles",
      "Charging systems",
      "Climate control",
      "Multi-brand inspections",
    ],
    vehicleBrands: ["Toyota", "Lexus", "Volvo", "Kia", "Hyundai", "Mitsubishi"],
    services: [
      createService(poznanId, {
        slug: "przeglad-phev-ev",
        name: "EV or plug-in inspection",
        category: "inspection",
        description: "Inspection of the electric drivetrain and routine service components.",
        price: {
          minGross: 340,
          maxGross: 690,
          currency: "PLN",
          factors: ["drivetrain type", "manufacturer scope", "materials"],
        },
        standardDurationMinutes: 105,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: { minDays: 0, maxDays: 3 },
        requiresInitialDiagnosis: false,
      }),
      createService(poznanId, {
        slug: "test-gniazda-ladowania",
        name: "Charging socket and cable test",
        category: "charging",
        description: "Measurement, connector inspection and charging point communication test.",
        price: {
          minGross: 210,
          maxGross: 440,
          currency: "PLN",
          factors: ["connector standard", "cable test", "communication faults"],
        },
        standardDurationMinutes: 60,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: true,
      }),
      createService(poznanId, {
        slug: "serwis-klimatyzacji-ev",
        name: "EV climate control service",
        category: "climate",
        description: "System service using oil designed for electric compressors.",
        price: {
          minGross: 320,
          maxGross: 790,
          currency: "PLN",
          factors: ["refrigerant type", "refrigerant quantity", "leak test"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
      createService(poznanId, {
        slug: "diagnostyka-baterii-phev",
        name: "Plug-in battery diagnostics",
        category: "battery",
        description: "BMS reading, usable-capacity test and imbalance analysis.",
        price: {
          minGross: 300,
          maxGross: 560,
          currency: "PLN",
          factors: ["BMS model", "road test", "report scope"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
    ],
    amenities: ["Waiting room", "Customer charger", "Card payments", "Wi-Fi"],
    openingHours: createOpeningHours("08:00", "17:00", {
      opensAt: "08:00",
      closesAt: "12:00",
    }),
    availabilitySlots: createFutureAvailabilitySlots(poznanId, {
      startAfterDays: 5,
      count: 7,
      durationMinutes: 90,
      weekdayHours: {
        1: ["08:00", "13:00"],
        2: ["11:00"],
        3: ["09:30", "14:00"],
        4: ["08:30"],
        5: ["10:00"],
        6: ["08:30"],
      },
    }),
  },
  {
    id: lublinId,
    slug: "ionowy-serwis-lublin-demo",
    name: "Jonowy Serwis Lublin — Demo",
    legalNotice: "Fictional service center created solely for the E-Mechanik demo.",
    status: "active",
    isDemo: true,
    isFeatured: false,
    acceptsNewClients: true,
    image: {
      url: "/mechanic-placeholder-01.svg",
      alt: "Placeholder mark for the fictional Jonowy Serwis Lublin service center",
      initials: "JS",
      accentColor: "#4338ca",
    },
    shortDescription:
      "Thermal diagnostics, heating, circulation pumps and EV body electrical systems.",
    description:
      "A fictional Lublin service center focused on thermal comfort and auxiliary EV systems. The data shows services whose repair time depends on initial fault diagnosis and parts availability.",
    yearsExperience: 6,
    location: {
      addressLine1: "6 Jonowa Street (demo address)",
      postalCode: "20-001",
      city: "Lublin",
      voivodeship: "lubelskie",
      countryCode: "PL",
      latitude: 51.2465,
      longitude: 22.5684,
      isApproximate: true,
    },
    contact: {
      email: "lublin@jonowy-serwis.example",
      phone: "+48 000 000 108",
      website: null,
    },
    specializations: [
      "Thermal management",
      "Cabin heating",
      "Circulation pumps",
      "Body electrical systems",
    ],
    vehicleBrands: ["Nissan", "Renault", "Peugeot", "Citroën", "Fiat", "BYD"],
    services: [
      createService(lublinId, {
        slug: "diagnostyka-ogrzewania",
        name: "Cabin heating diagnostics",
        category: "climate",
        description: "Testing of the heater, heat pump, sensors and airflow control.",
        price: {
          minGross: 240,
          maxGross: 590,
          currency: "PLN",
          factors: ["heating type", "component access", "road test"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: true,
      }),
      createService(lublinId, {
        slug: "wymiana-pompy-obiegowej",
        name: "Circulation pump diagnostics and replacement",
        category: "climate",
        description: "Flow inspection, bleeding and pump replacement after fault confirmation.",
        price: {
          minGross: 480,
          maxGross: 1450,
          currency: "PLN",
          factors: ["pump type", "coolant", "parts availability"],
        },
        standardDurationMinutes: 150,
        additionalDiagnosticMinutes: 45,
        partsLeadTime: { minDays: 1, maxDays: 8 },
        requiresInitialDiagnosis: true,
      }),
      createService(lublinId, {
        slug: "elektryka-nadwozia",
        name: "Body electrical diagnostics",
        category: "electrical",
        description: "Diagnosis of locks, windows, lighting, sensors and vehicle bus faults.",
        price: {
          minGross: 190,
          maxGross: 850,
          currency: "PLN",
          factors: ["diagnosis time", "wiring harness", "control module"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 60,
        partsLeadTime: { minDays: 0, maxDays: 7 },
        requiresInitialDiagnosis: true,
      }),
      createService(lublinId, {
        slug: "kontrola-ukladu-termicznego",
        name: "EV thermal system inspection",
        category: "inspection",
        description: "Inspection of battery, drivetrain and cabin circuits with temperature readings.",
        price: {
          minGross: 330,
          maxGross: 610,
          currency: "PLN",
          factors: ["number of circuits", "leak-test scope"],
        },
        standardDurationMinutes: 105,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
    ],
    amenities: ["Waiting room", "Wi-Fi", "Cashless payments"],
    openingHours: createOpeningHours("08:00", "16:30"),
    availabilitySlots: createFutureAvailabilitySlots(lublinId, {
      startAfterDays: 3,
      count: 7,
      durationMinutes: 90,
      weekdayHours: {
        1: ["08:00", "12:30"],
        2: ["10:00"],
        3: ["08:30", "13:30"],
        4: ["09:30"],
        5: ["08:00"],
      },
    }),
  },
];

export const DEMO_MECHANICS_COUNT = demoMechanics.length;

export const demoCities = Array.from(
  new Set(demoMechanics.map((mechanic) => mechanic.location.city)),
).sort((left, right) => left.localeCompare(right, "pl"));

export const demoVehicleBrands = Array.from(
  new Set(demoMechanics.flatMap((mechanic) => mechanic.vehicleBrands)),
).sort((left, right) => left.localeCompare(right, "pl"));

export const demoSpecializations = Array.from(
  new Set(demoMechanics.flatMap((mechanic) => mechanic.specializations)),
).sort((left, right) => left.localeCompare(right, "pl"));

export const demoServiceNames = Array.from(
  new Set(
    demoMechanics.flatMap((mechanic) =>
      mechanic.services.map((service) => service.name),
    ),
  ),
).sort((left, right) => left.localeCompare(right, "pl"));

export function normalizeSearchText(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase("pl")
    .replace(/ł/g, "l")
    .replace(/æ/g, "ae")
    .replace(/œ/g, "oe")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Great-circle distance in kilometres. The function does not mutate inputs. */
export function haversineDistanceKm(
  origin: Coordinates,
  destination: Coordinates,
): number {
  const earthRadiusKm = 6371.0088;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(destination.latitude - origin.latitude);
  const longitudeDelta = toRadians(destination.longitude - origin.longitude);
  const originLatitude = toRadians(origin.latitude);
  const destinationLatitude = toRadians(destination.latitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(originLatitude) *
      Math.cos(destinationLatitude) *
      Math.sin(longitudeDelta / 2) ** 2;

  return 2 * earthRadiusKm * Math.asin(Math.sqrt(Math.min(1, haversine)));
}

export function getDistanceToMechanicKm(
  mechanic: Mechanic,
  coordinates: Coordinates,
): number {
  return haversineDistanceKm(coordinates, mechanic.location);
}

export function getAvailableSlots(
  mechanic: Mechanic,
  referenceDate: Date = new Date(),
): AvailabilitySlot[] {
  const referenceTime = referenceDate.getTime();

  return mechanic.availabilitySlots
    .filter(
      (slot) =>
        slot.status === "available" && Date.parse(slot.startsAt) > referenceTime,
    )
    .sort((left, right) => Date.parse(left.startsAt) - Date.parse(right.startsAt));
}

export function getNextAvailableSlot(
  mechanic: Mechanic,
  referenceDate: Date = new Date(),
): AvailabilitySlot | null {
  return getAvailableSlots(mechanic, referenceDate)[0] ?? null;
}

function getWarsawDateForIsoInstant(isoInstant: string): string {
  return getWarsawDateString(new Date(isoInstant));
}

function includesNormalized(haystack: string, needle: string): boolean {
  return normalizeSearchText(haystack).includes(normalizeSearchText(needle));
}

function listIncludesNormalized(values: string[], needle: string): boolean {
  return values.some((value) => includesNormalized(value, needle));
}

function mechanicSearchHaystack(mechanic: Mechanic): string {
  return normalizeSearchText(
    [
      mechanic.name,
      mechanic.shortDescription,
      mechanic.description,
      mechanic.location.city,
      mechanic.location.postalCode,
      mechanic.location.voivodeship,
      ...mechanic.specializations,
      ...mechanic.vehicleBrands,
      ...mechanic.services.flatMap((service) => [
        service.name,
        service.description,
        SERVICE_CATEGORY_LABELS[service.category],
      ]),
    ].join(" "),
  );
}

function hasMatchingAvailability(
  mechanic: Mechanic,
  filters: MechanicSearchFilters,
  referenceDate: Date,
): boolean {
  const hasAvailabilityConstraint = Boolean(
    filters.availableDate ||
      filters.availableFrom ||
      filters.availableTo ||
      (filters.availableWithinDays !== null &&
        filters.availableWithinDays !== undefined),
  );

  if (!hasAvailabilityConstraint) {
    return true;
  }

  const fromDate = filters.availableFrom?.slice(0, 10);
  const toDate = filters.availableTo?.slice(0, 10);
  const requestedDate = filters.availableDate?.slice(0, 10);
  const lastAllowedInstant =
    filters.availableWithinDays !== null &&
    filters.availableWithinDays !== undefined
      ? referenceDate.getTime() +
        Math.max(0, filters.availableWithinDays) * 24 * 60 * 60 * 1000
      : null;

  return getAvailableSlots(mechanic, referenceDate).some((slot) => {
    const localDate = getWarsawDateForIsoInstant(slot.startsAt);
    const startsAt = Date.parse(slot.startsAt);

    return (
      (!requestedDate || localDate === requestedDate) &&
      (!fromDate || localDate >= fromDate) &&
      (!toDate || localDate <= toDate) &&
      (lastAllowedInstant === null || startsAt <= lastAllowedInstant)
    );
  });
}

/** Applies all filters to a new array and leaves the source array unchanged. */
export function filterMechanics(
  mechanics: readonly Mechanic[],
  filters: MechanicSearchFilters = {},
  referenceDate: Date = new Date(),
): Mechanic[] {
  const queryTokens = normalizeSearchText(filters.query ?? "")
    .split(" ")
    .filter(Boolean);

  return mechanics.filter((mechanic) => {
    if (mechanic.status !== "active") return false;
    if (queryTokens.length > 0) {
      const haystack = mechanicSearchHaystack(mechanic);
      if (!queryTokens.every((token) => haystack.includes(token))) return false;
    }

    if (
      filters.city &&
      !includesNormalized(mechanic.location.city, filters.city)
    ) {
      return false;
    }

    if (
      filters.postalCode &&
      !normalizeSearchText(mechanic.location.postalCode).includes(
        normalizeSearchText(filters.postalCode),
      )
    ) {
      return false;
    }

    if (
      filters.service &&
      !mechanic.services.some(
        (service) =>
          includesNormalized(service.name, filters.service as string) ||
          includesNormalized(
            SERVICE_CATEGORY_LABELS[service.category],
            filters.service as string,
          ),
      )
    ) {
      return false;
    }

    if (
      filters.specialization &&
      !listIncludesNormalized(
        mechanic.specializations,
        filters.specialization,
      )
    ) {
      return false;
    }

    if (
      filters.vehicleBrand &&
      !listIncludesNormalized(mechanic.vehicleBrands, filters.vehicleBrand)
    ) {
      return false;
    }

    if (
      filters.minExperienceYears !== null &&
      filters.minExperienceYears !== undefined &&
      mechanic.yearsExperience < filters.minExperienceYears
    ) {
      return false;
    }

    if (
      filters.userCoordinates &&
      filters.maxDistanceKm !== null &&
      filters.maxDistanceKm !== undefined &&
      getDistanceToMechanicKm(mechanic, filters.userCoordinates) >
        filters.maxDistanceKm
    ) {
      return false;
    }

    return hasMatchingAvailability(mechanic, filters, referenceDate);
  });
}

/** Sorts a copy by distance, nearest slot or descending experience. */
export function sortMechanics(
  mechanics: readonly Mechanic[],
  sortBy: MechanicSortOption,
  userCoordinates: Coordinates | null = null,
  referenceDate: Date = new Date(),
): Mechanic[] {
  const sorted = [...mechanics];
  const byName = (left: Mechanic, right: Mechanic) =>
    left.name.localeCompare(right.name, "pl");

  sorted.sort((left, right) => {
    if (sortBy === "distance") {
      if (!userCoordinates) return byName(left, right);
      const difference =
        getDistanceToMechanicKm(left, userCoordinates) -
        getDistanceToMechanicKm(right, userCoordinates);
      return difference || byName(left, right);
    }

    if (sortBy === "experience") {
      return right.yearsExperience - left.yearsExperience || byName(left, right);
    }

    const leftSlot = getNextAvailableSlot(left, referenceDate);
    const rightSlot = getNextAvailableSlot(right, referenceDate);
    const leftTime = leftSlot ? Date.parse(leftSlot.startsAt) : Number.POSITIVE_INFINITY;
    const rightTime = rightSlot
      ? Date.parse(rightSlot.startsAt)
      : Number.POSITIVE_INFINITY;

    return leftTime - rightTime || byName(left, right);
  });

  return sorted;
}

/** Convenience helper used by search pages that also need result metadata. */
export function searchMechanics(
  filters: MechanicSearchFilters = {},
  sortBy: MechanicSortOption = "nextAvailable",
  mechanics: readonly Mechanic[] = demoMechanics,
  referenceDate: Date = new Date(),
): MechanicSearchResult[] {
  const filtered = filterMechanics(mechanics, filters, referenceDate);
  const sorted = sortMechanics(
    filtered,
    sortBy,
    filters.userCoordinates ?? null,
    referenceDate,
  );

  return sorted.map((mechanic) => ({
    mechanic,
    distanceKm: filters.userCoordinates
      ? getDistanceToMechanicKm(mechanic, filters.userCoordinates)
      : null,
    nextAvailableSlot: getNextAvailableSlot(mechanic, referenceDate),
  }));
}

export function findMechanicById(
  id: string,
  mechanics: readonly Mechanic[] = demoMechanics,
): Mechanic | undefined {
  return mechanics.find((mechanic) => mechanic.id === id);
}

export function findMechanicBySlug(
  slug: string,
  mechanics: readonly Mechanic[] = demoMechanics,
): Mechanic | undefined {
  return mechanics.find((mechanic) => mechanic.slug === slug);
}
