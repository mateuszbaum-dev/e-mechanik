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
  "Poniedziałek",
  "Wtorek",
  "Środa",
  "Czwartek",
  "Piątek",
  "Sobota",
  "Niedziela",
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
  diagnostics: "Diagnostyka",
  battery: "Bateria trakcyjna",
  charging: "Układ ładowania",
  electrical: "Elektryka",
  drivetrain: "Układ napędowy",
  climate: "Klimatyzacja i termika",
  maintenance: "Serwis okresowy",
  software: "Oprogramowanie",
  inspection: "Przeglądy",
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
    throw new RangeError("Nieprawidłowa data lub godzina terminu.");
  }

  const wallClockAsUtc = Date.UTC(year, month - 1, day, hour, minute, 0);
  let instant = wallClockAsUtc;

  // Two passes also handle a date close to a daylight-saving-time boundary.
  for (let pass = 0; pass < 3; pass += 1) {
    instant = wallClockAsUtc - getTimeZoneOffsetMs(new Date(instant), WARSAW_TIME_ZONE);
  }

  return new Date(instant).toISOString();
}

/** Returns the calendar date visible in Poland for a given instant. */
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
    legalNotice: "Fikcyjny serwis utworzony wyłącznie na potrzeby demonstracji E-Mechanik.",
    status: "active",
    isDemo: true,
    isFeatured: true,
    acceptsNewClients: true,
    image: {
      url: "/mechanic-placeholder-01.svg",
      alt: "Znak zastępczy fikcyjnego serwisu ElektroKlucz Warszawa",
      initials: "EK",
      accentColor: "#0f766e",
    },
    shortDescription:
      "Diagnostyka baterii, układów wysokiego napięcia i ładowania aut elektrycznych.",
    description:
      "Demonstracyjny serwis skoncentrowany na diagnostyce układów wysokiego napięcia oraz bezpiecznej obsłudze baterii trakcyjnych. Zespół w scenariuszu demo prowadzi cyfrową kartę diagnostyczną i przed naprawą przedstawia orientacyjny zakres kosztów.",
    yearsExperience: 12,
    location: {
      addressLine1: "al. Zielonego Napięcia 12 (adres demonstracyjny)",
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
      "Diagnostyka baterii trakcyjnych",
      "Instalacje wysokiego napięcia",
      "Ładowarki pokładowe",
      "Aktualizacje oprogramowania",
    ],
    vehicleBrands: ["Tesla", "BMW", "Mercedes-Benz", "Volkswagen", "Audi"],
    services: [
      createService(warsawId, {
        slug: "diagnostyka-baterii-soh",
        name: "Diagnostyka baterii i raport SOH",
        category: "battery",
        description: "Pomiar kondycji baterii, odczyt błędów BMS i raport stanu ogniw.",
        price: {
          minGross: 320,
          maxGross: 520,
          currency: "PLN",
          factors: ["model pojazdu", "zakres raportu", "dostęp do danych BMS"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 0,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
      createService(warsawId, {
        slug: "przeglad-instalacji-hv",
        name: "Przegląd instalacji wysokiego napięcia",
        category: "inspection",
        description: "Kontrola przewodów HV, złączy, izolacji oraz zabezpieczeń układu.",
        price: {
          minGross: 280,
          maxGross: 460,
          currency: "PLN",
          factors: ["konstrukcja pojazdu", "dostępność punktów pomiarowych"],
        },
        standardDurationMinutes: 75,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
      createService(warsawId, {
        slug: "naprawa-ladowarki-pokladowej",
        name: "Diagnostyka i naprawa ładowarki pokładowej",
        category: "charging",
        description: "Weryfikacja OBC, komunikacji z ładowarką i obwodów ładowania AC.",
        price: {
          minGross: 650,
          maxGross: 2200,
          currency: "PLN",
          factors: ["rodzaj usterki", "koszt modułów", "konieczność kodowania"],
        },
        standardDurationMinutes: 180,
        additionalDiagnosticMinutes: 60,
        partsLeadTime: { minDays: 2, maxDays: 7 },
        requiresInitialDiagnosis: true,
      }),
      createService(warsawId, {
        slug: "aktualizacja-sterownikow",
        name: "Aktualizacja i konfiguracja sterowników",
        category: "software",
        description: "Kontrola wersji, aktualizacja kompatybilnych modułów i test końcowy.",
        price: {
          minGross: 240,
          maxGross: 480,
          currency: "PLN",
          factors: ["liczba modułów", "dostępność aktualizacji producenta"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: true,
      }),
    ],
    amenities: ["Poczekalnia", "Wi-Fi", "Płatność kartą", "Parking"],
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
    legalNotice: "Fikcyjny serwis utworzony wyłącznie na potrzeby demonstracji E-Mechanik.",
    status: "active",
    isDemo: true,
    isFeatured: true,
    acceptsNewClients: true,
    image: {
      url: "/mechanic-placeholder-02.svg",
      alt: "Znak zastępczy fikcyjnego serwisu Zielony Moment Gdańsk",
      initials: "ZM",
      accentColor: "#0369a1",
    },
    shortDescription:
      "Układy ładowania, klimatyzacja i pompy ciepła w samochodach elektrycznych.",
    description:
      "Fikcyjny warsztat z Trójmiasta specjalizujący się w problemach z ładowaniem i zarządzaniem temperaturą. Profil pokazuje, jak serwis może publikować czasy diagnostyki, możliwy czas oczekiwania na części oraz wolne terminy.",
    yearsExperience: 8,
    location: {
      addressLine1: "ul. Morskiej Energii 7 (adres demonstracyjny)",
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
      "Układy ładowania AC/DC",
      "Pompy ciepła",
      "Klimatyzacja EV",
      "Instalacja 12 V",
    ],
    vehicleBrands: ["Nissan", "Renault", "Kia", "Hyundai", "Volvo", "Polestar"],
    services: [
      createService(gdanskId, {
        slug: "diagnostyka-ladowania",
        name: "Diagnostyka problemów z ładowaniem",
        category: "charging",
        description: "Test portu, przewodu, komunikacji i ładowania AC oraz DC.",
        price: {
          minGross: 280,
          maxGross: 650,
          currency: "PLN",
          factors: ["typ złącza", "rodzaj usterki", "czas testu drogowego"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: true,
      }),
      createService(gdanskId, {
        slug: "serwis-pompy-ciepla",
        name: "Serwis pompy ciepła",
        category: "climate",
        description: "Diagnostyka wydajności, szczelności i sterowania układem termicznym.",
        price: {
          minGross: 420,
          maxGross: 1600,
          currency: "PLN",
          factors: ["czynnik chłodniczy", "dostęp do podzespołów", "części"],
        },
        standardDurationMinutes: 150,
        additionalDiagnosticMinutes: 45,
        partsLeadTime: { minDays: 1, maxDays: 5 },
        requiresInitialDiagnosis: true,
      }),
      createService(gdanskId, {
        slug: "przeglad-przed-zakupem",
        name: "Przegląd EV przed zakupem",
        category: "inspection",
        description: "Kontrola podwozia, układu ładowania i podstawowy raport baterii.",
        price: {
          minGross: 500,
          maxGross: 760,
          currency: "PLN",
          factors: ["model pojazdu", "rozszerzony raport baterii"],
        },
        standardDurationMinutes: 120,
        additionalDiagnosticMinutes: 0,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
      createService(gdanskId, {
        slug: "instalacja-12v",
        name: "Diagnostyka instalacji 12 V",
        category: "electrical",
        description: "Test akumulatora pomocniczego, przetwornicy DC/DC i poboru prądu.",
        price: {
          minGross: 190,
          maxGross: 680,
          currency: "PLN",
          factors: ["czas lokalizacji upływu", "wymiana akumulatora"],
        },
        standardDurationMinutes: 75,
        additionalDiagnosticMinutes: 45,
        partsLeadTime: { minDays: 0, maxDays: 2 },
        requiresInitialDiagnosis: true,
      }),
    ],
    amenities: ["Poczekalnia", "Stanowisko rowerowe", "Płatność kartą"],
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
    legalNotice: "Fikcyjny serwis utworzony wyłącznie na potrzeby demonstracji E-Mechanik.",
    status: "active",
    isDemo: true,
    isFeatured: false,
    acceptsNewClients: true,
    image: {
      url: "/mechanic-placeholder-03.svg",
      alt: "Znak zastępczy fikcyjnego serwisu Iskra EV Kraków",
      initials: "IE",
      accentColor: "#7c3aed",
    },
    shortDescription:
      "Zaawansowane pomiary baterii, balansowanie modułów i diagnostyka izolacji HV.",
    description:
      "Demonstracyjne laboratorium baterii dla kierowców z Małopolski. Przykładowy zespół wykonuje pomiary porównawcze modułów, sprawdza szczelność układu chłodzenia i dokumentuje wyniki bez sugerowania wymiany całej baterii bez diagnozy.",
    yearsExperience: 10,
    location: {
      addressLine1: "ul. Iskrowa 24 (adres demonstracyjny)",
      postalCode: "30-001",
      city: "Kraków",
      voivodeship: "małopolskie",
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
      "Baterie trakcyjne",
      "Balansowanie modułów",
      "Test izolacji HV",
      "Chłodzenie baterii",
    ],
    vehicleBrands: ["Tesla", "Skoda", "Volkswagen", "Cupra", "MG"],
    services: [
      createService(krakowId, {
        slug: "rozszerzony-test-soh",
        name: "Rozszerzony test SOH baterii",
        category: "battery",
        description: "Odczyt parametrów, próba obciążeniowa i omówienie raportu.",
        price: {
          minGross: 360,
          maxGross: 590,
          currency: "PLN",
          factors: ["pojemność baterii", "zakres próby", "model BMS"],
        },
        standardDurationMinutes: 120,
        additionalDiagnosticMinutes: 0,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
      createService(krakowId, {
        slug: "balansowanie-modulow",
        name: "Balansowanie i naprawa modułów",
        category: "battery",
        description: "Weryfikacja różnic napięć i praca na wskazanym module po diagnozie.",
        price: {
          minGross: 900,
          maxGross: 3400,
          currency: "PLN",
          factors: ["liczba modułów", "stan ogniw", "uszczelnienie pakietu"],
        },
        standardDurationMinutes: 360,
        additionalDiagnosticMinutes: 120,
        partsLeadTime: { minDays: 3, maxDays: 14 },
        requiresInitialDiagnosis: true,
      }),
      createService(krakowId, {
        slug: "uklad-chlodzenia-baterii",
        name: "Serwis chłodzenia baterii",
        category: "climate",
        description: "Test szczelności, obiegu płynu oraz pomp układu baterii.",
        price: {
          minGross: 460,
          maxGross: 1850,
          currency: "PLN",
          factors: ["miejsce nieszczelności", "płyn", "elementy obiegu"],
        },
        standardDurationMinutes: 180,
        additionalDiagnosticMinutes: 60,
        partsLeadTime: { minDays: 1, maxDays: 7 },
        requiresInitialDiagnosis: true,
      }),
      createService(krakowId, {
        slug: "pomiar-izolacji-hv",
        name: "Pomiar izolacji układu HV",
        category: "diagnostics",
        description: "Bezpieczny pomiar rezystancji izolacji i lokalizacja obwodu usterki.",
        price: {
          minGross: 310,
          maxGross: 640,
          currency: "PLN",
          factors: ["liczba obwodów", "dostęp do złączy serwisowych"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 45,
        partsLeadTime: null,
        requiresInitialDiagnosis: true,
      }),
    ],
    amenities: ["Raport PDF", "Płatność kartą", "Parking", "Odbiór po godzinach"],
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
    legalNotice: "Fikcyjny serwis utworzony wyłącznie na potrzeby demonstracji E-Mechanik.",
    status: "active",
    isDemo: true,
    isFeatured: true,
    acceptsNewClients: true,
    image: {
      url: "/mechanic-placeholder-04.svg",
      alt: "Znak zastępczy fikcyjnego serwisu OgniwoLab Wrocław",
      initials: "OL",
      accentColor: "#b45309",
    },
    shortDescription:
      "Silniki elektryczne, falowniki, przekładnie redukcyjne i porty ładowania.",
    description:
      "Fikcyjny wrocławski serwis układów napędowych EV. Scenariusz profilu obejmuje diagnostykę drgań, falownika i przekładni, a przy naprawach wymagających części pokazuje szacowany przedział dostawy.",
    yearsExperience: 14,
    location: {
      addressLine1: "ul. Ogniwowa 18 (adres demonstracyjny)",
      postalCode: "50-001",
      city: "Wrocław",
      voivodeship: "dolnośląskie",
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
      "Silniki elektryczne",
      "Falowniki",
      "Przekładnie redukcyjne",
      "Porty ładowania",
    ],
    vehicleBrands: ["BMW", "Mercedes-Benz", "Ford", "Jaguar", "Porsche"],
    services: [
      createService(wroclawId, {
        slug: "diagnostyka-ukladu-napedowego",
        name: "Diagnostyka układu napędowego",
        category: "drivetrain",
        description: "Analiza błędów, hałasu, drgań oraz parametrów silnika trakcyjnego.",
        price: {
          minGross: 350,
          maxGross: 720,
          currency: "PLN",
          factors: ["zakres testu", "konieczność jazdy próbnej", "dostęp do napędu"],
        },
        standardDurationMinutes: 120,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: true,
      }),
      createService(wroclawId, {
        slug: "naprawa-falownika",
        name: "Diagnostyka i naprawa falownika",
        category: "electrical",
        description: "Pomiary wejścia i wyjścia, chłodzenia oraz sterowania falownikiem.",
        price: {
          minGross: 850,
          maxGross: 3900,
          currency: "PLN",
          factors: ["uszkodzony podzespół", "części", "programowanie"],
        },
        standardDurationMinutes: 300,
        additionalDiagnosticMinutes: 90,
        partsLeadTime: { minDays: 4, maxDays: 18 },
        requiresInitialDiagnosis: true,
      }),
      createService(wroclawId, {
        slug: "serwis-przekladni-redukcyjnej",
        name: "Serwis przekładni redukcyjnej",
        category: "drivetrain",
        description: "Ocena szczelności i łożysk, wymiana oleju lub naprawa po diagnozie.",
        price: {
          minGross: 420,
          maxGross: 2800,
          currency: "PLN",
          factors: ["zakres zużycia", "łożyska i uszczelnienia", "demontaż"],
        },
        standardDurationMinutes: 240,
        additionalDiagnosticMinutes: 60,
        partsLeadTime: { minDays: 2, maxDays: 10 },
        requiresInitialDiagnosis: true,
      }),
      createService(wroclawId, {
        slug: "naprawa-portu-ladowania",
        name: "Naprawa portu ładowania",
        category: "charging",
        description: "Kontrola blokady, pinów, wiązki i komunikacji portu z pojazdem.",
        price: {
          minGross: 300,
          maxGross: 1350,
          currency: "PLN",
          factors: ["typ złącza", "wiązka", "mechanizm blokady"],
        },
        standardDurationMinutes: 120,
        additionalDiagnosticMinutes: 45,
        partsLeadTime: { minDays: 1, maxDays: 6 },
        requiresInitialDiagnosis: true,
      }),
    ],
    amenities: ["Auto zastępcze po uzgodnieniu", "Wi-Fi", "Parking monitorowany"],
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
    legalNotice: "Fikcyjny serwis utworzony wyłącznie na potrzeby demonstracji E-Mechanik.",
    status: "active",
    isDemo: true,
    isFeatured: false,
    acceptsNewClients: true,
    image: {
      url: "/mechanic-placeholder-02.svg",
      alt: "Znak zastępczy fikcyjnego serwisu Voltowy Garaż Katowice",
      initials: "VG",
      accentColor: "#be123c",
    },
    shortDescription:
      "Hamulce, zawieszenie i serwis eksploatacyjny dostosowany do cięższych aut EV.",
    description:
      "Demonstracyjny serwis ogólnomechaniczny przygotowany do obsługi samochodów elektrycznych. Profil podkreśla kontrolę elementów narażonych na masę i wysoki moment obrotowy oraz bezpieczne procedury odłączenia układu HV.",
    yearsExperience: 16,
    location: {
      addressLine1: "ul. Voltowa 31 (adres demonstracyjny)",
      postalCode: "40-001",
      city: "Katowice",
      voivodeship: "śląskie",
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
      "Hamulce EV",
      "Zawieszenie",
      "Przeglądy okresowe",
      "Układ kierowniczy",
    ],
    vehicleBrands: ["Tesla", "Kia", "Hyundai", "Ford", "Dacia"],
    services: [
      createService(katowiceId, {
        slug: "serwis-hamulcow-ev",
        name: "Serwis hamulców EV",
        category: "maintenance",
        description: "Kontrola zacisków, tarcz, płynu i działania hamowania rekuperacyjnego.",
        price: {
          minGross: 260,
          maxGross: 1250,
          currency: "PLN",
          factors: ["stan zacisków", "części", "wymiana płynu"],
        },
        standardDurationMinutes: 120,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: { minDays: 0, maxDays: 3 },
        requiresInitialDiagnosis: false,
      }),
      createService(katowiceId, {
        slug: "diagnostyka-zawieszenia",
        name: "Diagnostyka zawieszenia",
        category: "diagnostics",
        description: "Kontrola luzów, amortyzatorów i geometrii z uwzględnieniem masy EV.",
        price: {
          minGross: 180,
          maxGross: 390,
          currency: "PLN",
          factors: ["zakres pomiarów", "geometria kół"],
        },
        standardDurationMinutes: 60,
        additionalDiagnosticMinutes: 0,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
      createService(katowiceId, {
        slug: "przeglad-okresowy-ev",
        name: "Przegląd okresowy EV",
        category: "inspection",
        description: "Wielopunktowa kontrola podwozia, płynów, filtrów i złączy.",
        price: {
          minGross: 330,
          maxGross: 620,
          currency: "PLN",
          factors: ["model auta", "zakres producenta", "filtry"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 0,
        partsLeadTime: { minDays: 0, maxDays: 2 },
        requiresInitialDiagnosis: false,
      }),
      createService(katowiceId, {
        slug: "geometria-kol",
        name: "Geometria kół samochodu elektrycznego",
        category: "maintenance",
        description: "Pomiar i regulacja geometrii zgodnie z danymi dla konkretnego EV.",
        price: {
          minGross: 220,
          maxGross: 420,
          currency: "PLN",
          factors: ["liczba regulowanych osi", "zapieczone elementy"],
        },
        standardDurationMinutes: 75,
        additionalDiagnosticMinutes: 15,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
    ],
    amenities: ["Poczekalnia", "Płatność kartą", "Dostęp bez barier"],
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
    legalNotice: "Fikcyjny serwis utworzony wyłącznie na potrzeby demonstracji E-Mechanik.",
    status: "active",
    isDemo: true,
    isFeatured: false,
    acceptsNewClients: true,
    image: {
      url: "/mechanic-placeholder-03.svg",
      alt: "Znak zastępczy fikcyjnego serwisu E-Klucz Łódź",
      initials: "EŁ",
      accentColor: "#0e7490",
    },
    shortDescription:
      "Szybkie przeglądy flot EV, diagnostyka komputerowa i przygotowanie do trasy.",
    description:
      "Fikcyjny łódzki punkt obsługi klientów indywidualnych i małych flot. Oferta demonstracyjna łączy przegląd eksploatacyjny z raportem błędów, kontrolą opon oraz planem dalszych czynności serwisowych.",
    yearsExperience: 7,
    location: {
      addressLine1: "ul. Cichego Silnika 9 (adres demonstracyjny)",
      postalCode: "90-001",
      city: "Łódź",
      voivodeship: "łódzkie",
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
      "Obsługa flot EV",
      "Diagnostyka komputerowa",
      "Opony i geometria",
      "Przeglądy przed trasą",
    ],
    vehicleBrands: ["Renault", "Nissan", "Peugeot", "Citroën", "Opel"],
    services: [
      createService(lodzId, {
        slug: "szybka-diagnostyka-komputerowa",
        name: "Szybka diagnostyka komputerowa",
        category: "diagnostics",
        description: "Odczyt systemów pojazdu, raport błędów i plan dalszej diagnostyki.",
        price: {
          minGross: 190,
          maxGross: 330,
          currency: "PLN",
          factors: ["liczba sterowników", "zakres raportu"],
        },
        standardDurationMinutes: 45,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
      createService(lodzId, {
        slug: "przeglad-flotowy-ev",
        name: "Przegląd flotowy EV",
        category: "inspection",
        description: "Standaryzowana kontrola pojazdu z cyfrowym protokołem dla floty.",
        price: {
          minGross: 290,
          maxGross: 480,
          currency: "PLN",
          factors: ["liczba pojazdów", "zakres protokołu", "dojazd"],
        },
        standardDurationMinutes: 75,
        additionalDiagnosticMinutes: 0,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
      createService(lodzId, {
        slug: "serwis-opon-ev",
        name: "Serwis opon EV",
        category: "maintenance",
        description: "Wymiana, wyważenie i kontrola opon o podwyższonej nośności.",
        price: {
          minGross: 180,
          maxGross: 420,
          currency: "PLN",
          factors: ["rozmiar felgi", "czujniki TPMS", "typ opony"],
        },
        standardDurationMinutes: 60,
        additionalDiagnosticMinutes: 0,
        partsLeadTime: { minDays: 0, maxDays: 4 },
        requiresInitialDiagnosis: false,
      }),
      createService(lodzId, {
        slug: "kontrola-przed-trasa",
        name: "Kontrola EV przed długą trasą",
        category: "inspection",
        description: "Kontrola stanu auta, ładowania, opon i podstawowych parametrów baterii.",
        price: {
          minGross: 250,
          maxGross: 390,
          currency: "PLN",
          factors: ["model pojazdu", "rozszerzony test baterii"],
        },
        standardDurationMinutes: 60,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
    ],
    amenities: ["Szybka ścieżka flotowa", "Wi-Fi", "Faktura elektroniczna"],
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
    legalNotice: "Fikcyjny serwis utworzony wyłącznie na potrzeby demonstracji E-Mechanik.",
    status: "active",
    isDemo: true,
    isFeatured: true,
    acceptsNewClients: true,
    image: {
      url: "/mechanic-placeholder-04.svg",
      alt: "Znak zastępczy fikcyjnego serwisu Prąd i Koła Poznań",
      initials: "PK",
      accentColor: "#15803d",
    },
    shortDescription:
      "Serwis aut elektrycznych i plug-in: ładowanie, bateria, klimatyzacja oraz przeglądy.",
    description:
      "Demonstracyjny serwis wielomarkowy dla samochodów elektrycznych i hybryd plug-in. Przykładowa oferta pozwala porównać zakres prac, orientacyjną cenę i czas usługi przed wyborem terminu.",
    yearsExperience: 11,
    location: {
      addressLine1: "ul. Dobrego Zasięgu 15 (adres demonstracyjny)",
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
      "Samochody plug-in",
      "Układy ładowania",
      "Klimatyzacja",
      "Przeglądy wielomarkowe",
    ],
    vehicleBrands: ["Toyota", "Lexus", "Volvo", "Kia", "Hyundai", "Mitsubishi"],
    services: [
      createService(poznanId, {
        slug: "przeglad-phev-ev",
        name: "Przegląd EV lub plug-in",
        category: "inspection",
        description: "Kontrola napędu elektrycznego i elementów eksploatacyjnych pojazdu.",
        price: {
          minGross: 340,
          maxGross: 690,
          currency: "PLN",
          factors: ["typ napędu", "zakres producenta", "materiały"],
        },
        standardDurationMinutes: 105,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: { minDays: 0, maxDays: 3 },
        requiresInitialDiagnosis: false,
      }),
      createService(poznanId, {
        slug: "test-gniazda-ladowania",
        name: "Test gniazda i przewodu ładowania",
        category: "charging",
        description: "Pomiar, oględziny złącza i test komunikacji z punktem ładowania.",
        price: {
          minGross: 210,
          maxGross: 440,
          currency: "PLN",
          factors: ["standard złącza", "test przewodu", "błędy komunikacji"],
        },
        standardDurationMinutes: 60,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: true,
      }),
      createService(poznanId, {
        slug: "serwis-klimatyzacji-ev",
        name: "Serwis klimatyzacji EV",
        category: "climate",
        description: "Obsługa układu z olejem przeznaczonym do sprężarek elektrycznych.",
        price: {
          minGross: 320,
          maxGross: 790,
          currency: "PLN",
          factors: ["rodzaj czynnika", "ilość czynnika", "test szczelności"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
      createService(poznanId, {
        slug: "diagnostyka-baterii-phev",
        name: "Diagnostyka baterii plug-in",
        category: "battery",
        description: "Odczyt BMS, test pojemności użytkowej i analiza nierównowagi.",
        price: {
          minGross: 300,
          maxGross: 560,
          currency: "PLN",
          factors: ["model BMS", "próba drogowa", "zakres raportu"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
    ],
    amenities: ["Poczekalnia", "Ładowarka dla klientów", "Płatność kartą", "Wi-Fi"],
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
    legalNotice: "Fikcyjny serwis utworzony wyłącznie na potrzeby demonstracji E-Mechanik.",
    status: "active",
    isDemo: true,
    isFeatured: false,
    acceptsNewClients: true,
    image: {
      url: "/mechanic-placeholder-01.svg",
      alt: "Znak zastępczy fikcyjnego serwisu Jonowy Serwis Lublin",
      initials: "JS",
      accentColor: "#4338ca",
    },
    shortDescription:
      "Diagnostyka termiczna, ogrzewanie, pompy obiegowe i elektryka nadwozia EV.",
    description:
      "Fikcyjny serwis z Lublina skupiony na komforcie termicznym i instalacjach pomocniczych samochodu elektrycznego. Dane pokazują ofertę dla usterek, których czas naprawy zależy od wcześniejszej lokalizacji problemu i dostępności części.",
    yearsExperience: 6,
    location: {
      addressLine1: "ul. Jonowa 6 (adres demonstracyjny)",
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
      "Zarządzanie temperaturą",
      "Ogrzewanie kabiny",
      "Pompy obiegowe",
      "Elektryka nadwozia",
    ],
    vehicleBrands: ["Nissan", "Renault", "Peugeot", "Citroën", "Fiat", "BYD"],
    services: [
      createService(lublinId, {
        slug: "diagnostyka-ogrzewania",
        name: "Diagnostyka ogrzewania kabiny",
        category: "climate",
        description: "Test grzałki, pompy ciepła, czujników i sterowania nawiewem.",
        price: {
          minGross: 240,
          maxGross: 590,
          currency: "PLN",
          factors: ["rodzaj ogrzewania", "dostęp do elementów", "test drogowy"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: true,
      }),
      createService(lublinId, {
        slug: "wymiana-pompy-obiegowej",
        name: "Diagnostyka i wymiana pompy obiegowej",
        category: "climate",
        description: "Kontrola przepływu, odpowietrzenie i wymiana pompy po potwierdzeniu usterki.",
        price: {
          minGross: 480,
          maxGross: 1450,
          currency: "PLN",
          factors: ["typ pompy", "płyn", "dostępność części"],
        },
        standardDurationMinutes: 150,
        additionalDiagnosticMinutes: 45,
        partsLeadTime: { minDays: 1, maxDays: 8 },
        requiresInitialDiagnosis: true,
      }),
      createService(lublinId, {
        slug: "elektryka-nadwozia",
        name: "Diagnostyka elektryki nadwozia",
        category: "electrical",
        description: "Lokalizacja usterek zamków, szyb, oświetlenia, czujników i magistrali.",
        price: {
          minGross: 190,
          maxGross: 850,
          currency: "PLN",
          factors: ["czas lokalizacji", "wiązka", "moduł sterujący"],
        },
        standardDurationMinutes: 90,
        additionalDiagnosticMinutes: 60,
        partsLeadTime: { minDays: 0, maxDays: 7 },
        requiresInitialDiagnosis: true,
      }),
      createService(lublinId, {
        slug: "kontrola-ukladu-termicznego",
        name: "Kontrola układu termicznego EV",
        category: "inspection",
        description: "Kontrola obiegów baterii, napędu i kabiny wraz z odczytem temperatur.",
        price: {
          minGross: 330,
          maxGross: 610,
          currency: "PLN",
          factors: ["liczba obiegów", "zakres testu szczelności"],
        },
        standardDurationMinutes: 105,
        additionalDiagnosticMinutes: 30,
        partsLeadTime: null,
        requiresInitialDiagnosis: false,
      }),
    ],
    amenities: ["Poczekalnia", "Wi-Fi", "Płatność bezgotówkowa"],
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
