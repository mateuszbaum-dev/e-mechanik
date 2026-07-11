export const WARSAW_TIME_ZONE = "Europe/Warsaw" as const;

export type CurrencyCode = "PLN";

export type AvailabilitySlotStatus =
  | "available"
  | "held"
  | "booked"
  | "blocked";

export type MechanicStatus = "active" | "inactive";

export type ServiceCategory =
  | "diagnostics"
  | "battery"
  | "charging"
  | "electrical"
  | "drivetrain"
  | "climate"
  | "maintenance"
  | "software"
  | "inspection";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface MechanicLocation extends Coordinates {
  addressLine1: string;
  postalCode: string;
  city: string;
  voivodeship: string;
  countryCode: "PL";
  /** Demo coordinates point to the city area, not to a real workshop. */
  isApproximate: boolean;
}

export interface MechanicContact {
  email: string;
  phone: string;
  website: string | null;
}

export interface PriceRange {
  minGross: number;
  maxGross: number;
  currency: CurrencyCode;
  factors: string[];
}

export interface PartsLeadTime {
  minDays: number;
  maxDays: number;
}

export interface MechanicService {
  id: string;
  slug: string;
  name: string;
  category: ServiceCategory;
  description: string;
  price: PriceRange;
  standardDurationMinutes: number;
  additionalDiagnosticMinutes: number;
  partsLeadTime: PartsLeadTime | null;
  requiresInitialDiagnosis: boolean;
}

export interface OpeningHoursEntry {
  /** ISO weekday: Monday = 1, Sunday = 7. */
  dayOfWeek: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  dayLabel: string;
  opensAt: string | null;
  closesAt: string | null;
  isClosed: boolean;
}

export interface AvailabilitySlot {
  id: string;
  mechanicId: string;
  startsAt: string;
  endsAt: string;
  timeZone: typeof WARSAW_TIME_ZONE;
  status: AvailabilitySlotStatus;
}

export interface MechanicImage {
  url: string | null;
  alt: string;
  initials: string;
  accentColor: string;
}

export interface Mechanic {
  id: string;
  slug: string;
  name: string;
  legalNotice: string;
  status: MechanicStatus;
  isDemo: boolean;
  isFeatured: boolean;
  acceptsNewClients: boolean;
  image: MechanicImage;
  shortDescription: string;
  description: string;
  yearsExperience: number;
  location: MechanicLocation;
  contact: MechanicContact;
  specializations: string[];
  vehicleBrands: string[];
  services: MechanicService[];
  amenities: string[];
  openingHours: OpeningHoursEntry[];
  availabilitySlots: AvailabilitySlot[];
}

export interface MechanicSearchFilters {
  /** Searches name, city, postal code, services, brands and specializations. */
  query?: string;
  city?: string;
  postalCode?: string;
  userCoordinates?: Coordinates | null;
  maxDistanceKm?: number | null;
  availableDate?: string;
  availableFrom?: string;
  availableTo?: string;
  availableWithinDays?: number | null;
  service?: string;
  specialization?: string;
  vehicleBrand?: string;
  minExperienceYears?: number | null;
}

export type MechanicSortOption =
  | "distance"
  | "nextAvailable"
  | "experience";

export interface MechanicSearchResult {
  mechanic: Mechanic;
  distanceKm: number | null;
  nextAvailableSlot: AvailabilitySlot | null;
}
