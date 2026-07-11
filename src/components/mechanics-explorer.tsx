"use client";

import { useMemo, useState } from "react";
import { CalendarDays, LocateFixed, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import type { Coordinates, Mechanic, MechanicSortOption } from "@/lib/types";
import {
  demoServiceNames,
  demoSpecializations,
  demoVehicleBrands,
  searchMechanics,
} from "@/lib/demo-data";
import { Button, inputClass } from "@/components/ui";
import { MechanicCard } from "@/components/mechanic-card";

type Filters = {
  location: string;
  brand: string;
  service: string;
  specialization: string;
  date: string;
  withinDays: string;
  experience: string;
  maxDistance: string;
};

const emptyFilters: Filters = { location: "", brand: "", service: "", specialization: "", date: "", withinDays: "", experience: "", maxDistance: "" };

export function MechanicsExplorer({ mechanics, compact = false }: { mechanics: Mechanic[]; compact?: boolean }) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [sort, setSort] = useState<MechanicSortOption>("nextAvailable");
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [locationStatus, setLocationStatus] = useState<string>("");
  const [showAdvanced, setShowAdvanced] = useState(!compact);

  const results = useMemo(
    () => searchMechanics(
      {
        query: filters.location || undefined,
        vehicleBrand: filters.brand || undefined,
        service: filters.service || undefined,
        specialization: filters.specialization || undefined,
        availableDate: filters.date || undefined,
        availableWithinDays: filters.withinDays ? Number(filters.withinDays) : undefined,
        minExperienceYears: filters.experience ? Number(filters.experience) : undefined,
        userCoordinates: coordinates,
        maxDistanceKm: coordinates && filters.maxDistance ? Number(filters.maxDistance) : undefined,
      },
      sort,
      mechanics,
    ),
    [coordinates, filters, mechanics, sort],
  );

  function update<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function requestLocation() {
    if (!navigator.geolocation) {
      setLocationStatus("Ta przeglądarka nie obsługuje lokalizacji. Wpisz miasto lub kod pocztowy.");
      return;
    }
    setLocationStatus("Pobieramy Twoją lokalizację…");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({ latitude: position.coords.latitude, longitude: position.coords.longitude });
        setLocationStatus("Lokalizacja aktywna — odległości zostały przeliczone.");
        setSort("distance");
      },
      () => setLocationStatus("Nie uzyskaliśmy dostępu. Nadal możesz wpisać miasto lub kod pocztowy."),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300_000 },
    );
  }

  function reset() {
    setFilters(emptyFilters);
    setCoordinates(null);
    setLocationStatus("");
    setSort("nextAvailable");
  }

  return (
    <section aria-label="Wyszukiwarka mechaników">
      <div className="surface-card relative z-10 p-4 sm:p-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="xl:col-span-1">
            <label className="mb-1.5 block text-sm font-bold" htmlFor="search-location">Miejscowość lub kod pocztowy</label>
            <div className="relative"><Search className="pointer-events-none absolute left-4 top-3.5 text-muted" size={20} aria-hidden="true" /><input id="search-location" className={`${inputClass} pl-11`} value={filters.location} onChange={(event) => update("location", event.target.value)} placeholder="np. Warszawa lub 00-001" /></div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold" htmlFor="search-brand">Marka samochodu</label>
            <select id="search-brand" className={inputClass} value={filters.brand} onChange={(event) => update("brand", event.target.value)}><option value="">Wszystkie marki</option>{demoVehicleBrands.map((item) => <option key={item}>{item}</option>)}</select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold" htmlFor="search-service">Usługa lub problem</label>
            <select id="search-service" className={inputClass} value={filters.service} onChange={(event) => update("service", event.target.value)}><option value="">Wszystkie usługi</option>{demoServiceNames.map((item) => <option key={item}>{item}</option>)}</select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold" htmlFor="search-date">Preferowany dzień</label>
            <div className="relative"><CalendarDays className="pointer-events-none absolute left-4 top-3.5 text-muted" size={20} aria-hidden="true" /><input id="search-date" type="date" className={`${inputClass} pl-11`} value={filters.date} min={new Date().toISOString().slice(0, 10)} onChange={(event) => update("date", event.target.value)} /></div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="button" variant="secondary" onClick={requestLocation}><LocateFixed size={18} className="mr-2" aria-hidden="true" />Użyj mojej lokalizacji</Button>
          <Button type="button" variant="ghost" onClick={() => setShowAdvanced((value) => !value)} aria-expanded={showAdvanced}><SlidersHorizontal size={18} className="mr-2" aria-hidden="true" />{showAdvanced ? "Mniej filtrów" : "Więcej filtrów"}</Button>
          <Button type="button" variant="ghost" onClick={reset}><RotateCcw size={17} className="mr-2" aria-hidden="true" />Wyczyść</Button>
          {locationStatus ? <p className="text-sm font-semibold text-muted" role="status">{locationStatus}</p> : null}
        </div>

        {showAdvanced ? (
          <div className="mt-5 grid gap-4 border-t border-forest/10 pt-5 sm:grid-cols-2 lg:grid-cols-4">
            <div><label className="mb-1.5 block text-sm font-bold" htmlFor="filter-specialization">Specjalizacja</label><select id="filter-specialization" className={inputClass} value={filters.specialization} onChange={(event) => update("specialization", event.target.value)}><option value="">Dowolna</option>{demoSpecializations.map((item) => <option key={item}>{item}</option>)}</select></div>
            <div><label className="mb-1.5 block text-sm font-bold" htmlFor="filter-availability">Dostępność</label><select id="filter-availability" className={inputClass} value={filters.withinDays} onChange={(event) => update("withinDays", event.target.value)}><option value="">Dowolny termin</option><option value="3">W ciągu 3 dni</option><option value="7">W ciągu 7 dni</option><option value="14">W ciągu 14 dni</option></select></div>
            <div><label className="mb-1.5 block text-sm font-bold" htmlFor="filter-experience">Doświadczenie</label><select id="filter-experience" className={inputClass} value={filters.experience} onChange={(event) => update("experience", event.target.value)}><option value="">Dowolne</option><option value="5">Minimum 5 lat</option><option value="10">Minimum 10 lat</option><option value="15">Minimum 15 lat</option></select></div>
            <div><label className="mb-1.5 block text-sm font-bold" htmlFor="filter-distance">Maks. odległość</label><select id="filter-distance" className={inputClass} value={filters.maxDistance} disabled={!coordinates} onChange={(event) => update("maxDistance", event.target.value)}><option value="">Bez limitu</option><option value="10">10 km</option><option value="25">25 km</option><option value="50">50 km</option><option value="100">100 km</option></select></div>
          </div>
        ) : null}
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-sm font-bold uppercase tracking-wider text-forest/70">Fikcyjne serwisy demonstracyjne</p><h2 className="mt-1 text-2xl font-extrabold text-ink">{results.length} {results.length === 1 ? "dopasowany serwis" : "dopasowanych serwisów"}</h2></div>
        <div><label className="mb-1.5 block text-sm font-bold" htmlFor="sort-mechanics">Sortuj wyniki</label><select id="sort-mechanics" className={`${inputClass} min-w-60`} value={sort} onChange={(event) => setSort(event.target.value as MechanicSortOption)}><option value="nextAvailable">Najbliższy termin</option><option value="distance" disabled={!coordinates}>Najmniejsza odległość</option><option value="experience">Największe doświadczenie</option></select></div>
      </div>

      {results.length ? (
        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {results.map((result) => <MechanicCard key={result.mechanic.id} {...result} />)}
        </div>
      ) : (
        <div className="surface-card mt-6 py-16 text-center"><Search className="mx-auto text-forest" size={34} aria-hidden="true" /><h3 className="mt-4 text-xl font-extrabold">Brak serwisów dla tych filtrów</h3><p className="mx-auto mt-2 max-w-md text-muted">Zmień termin, zwiększ odległość lub usuń część filtrów.</p><Button className="mt-5" onClick={reset}>Wyczyść filtry</Button></div>
      )}
    </section>
  );
}
