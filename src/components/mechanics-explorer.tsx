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
      setLocationStatus("This browser does not support location services. Enter a city or postcode instead.");
      return;
    }
    setLocationStatus("Getting your location…");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({ latitude: position.coords.latitude, longitude: position.coords.longitude });
        setLocationStatus("Location enabled — distances have been recalculated.");
        setSort("distance");
      },
      () => setLocationStatus("Location access was not granted. You can still enter a city or postcode."),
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
    <section aria-label="Mechanic search">
      <div className="surface-card relative z-10 p-4 sm:p-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="xl:col-span-1">
            <label className="mb-1.5 block text-sm font-bold" htmlFor="search-location">City or postcode</label>
            <div className="relative"><Search className="pointer-events-none absolute left-4 top-3.5 text-muted" size={20} aria-hidden="true" /><input id="search-location" className={`${inputClass} pl-11`} value={filters.location} onChange={(event) => update("location", event.target.value)} placeholder="e.g. Warsaw or 00-001" /></div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold" htmlFor="search-brand">Vehicle brand</label>
            <select id="search-brand" className={inputClass} value={filters.brand} onChange={(event) => update("brand", event.target.value)}><option value="">All brands</option>{demoVehicleBrands.map((item) => <option key={item}>{item}</option>)}</select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold" htmlFor="search-service">Service or issue</label>
            <select id="search-service" className={inputClass} value={filters.service} onChange={(event) => update("service", event.target.value)}><option value="">All services</option>{demoServiceNames.map((item) => <option key={item}>{item}</option>)}</select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold" htmlFor="search-date">Preferred date</label>
            <div className="relative"><CalendarDays className="pointer-events-none absolute left-4 top-3.5 text-muted" size={20} aria-hidden="true" /><input id="search-date" type="date" className={`${inputClass} pl-11`} value={filters.date} min={new Date().toISOString().slice(0, 10)} onChange={(event) => update("date", event.target.value)} /></div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="button" variant="secondary" onClick={requestLocation}><LocateFixed size={18} className="mr-2" aria-hidden="true" />Use my location</Button>
          <Button type="button" variant="ghost" onClick={() => setShowAdvanced((value) => !value)} aria-expanded={showAdvanced}><SlidersHorizontal size={18} className="mr-2" aria-hidden="true" />{showAdvanced ? "Fewer filters" : "More filters"}</Button>
          <Button type="button" variant="ghost" onClick={reset}><RotateCcw size={17} className="mr-2" aria-hidden="true" />Clear</Button>
          {locationStatus ? <p className="text-sm font-semibold text-muted" role="status">{locationStatus}</p> : null}
        </div>

        {showAdvanced ? (
          <div className="mt-5 grid gap-4 border-t border-forest/10 pt-5 sm:grid-cols-2 lg:grid-cols-4">
            <div><label className="mb-1.5 block text-sm font-bold" htmlFor="filter-specialization">Expertise</label><select id="filter-specialization" className={inputClass} value={filters.specialization} onChange={(event) => update("specialization", event.target.value)}><option value="">Any</option>{demoSpecializations.map((item) => <option key={item}>{item}</option>)}</select></div>
            <div><label className="mb-1.5 block text-sm font-bold" htmlFor="filter-availability">Availability</label><select id="filter-availability" className={inputClass} value={filters.withinDays} onChange={(event) => update("withinDays", event.target.value)}><option value="">Any date</option><option value="3">Within 3 days</option><option value="7">Within 7 days</option><option value="14">Within 14 days</option></select></div>
            <div><label className="mb-1.5 block text-sm font-bold" htmlFor="filter-experience">Experience</label><select id="filter-experience" className={inputClass} value={filters.experience} onChange={(event) => update("experience", event.target.value)}><option value="">Any</option><option value="5">At least 5 years</option><option value="10">At least 10 years</option><option value="15">At least 15 years</option></select></div>
            <div><label className="mb-1.5 block text-sm font-bold" htmlFor="filter-distance">Maximum distance</label><select id="filter-distance" className={inputClass} value={filters.maxDistance} disabled={!coordinates} onChange={(event) => update("maxDistance", event.target.value)}><option value="">No limit</option><option value="10">10 km</option><option value="25">25 km</option><option value="50">50 km</option><option value="100">100 km</option></select></div>
          </div>
        ) : null}
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-sm font-bold uppercase tracking-wider text-forest/70">Fictional demo service centers</p><h2 className="mt-1 text-2xl font-extrabold text-ink">{results.length} matching {results.length === 1 ? "service center" : "service centers"}</h2></div>
        <div><label className="mb-1.5 block text-sm font-bold" htmlFor="sort-mechanics">Sort results</label><select id="sort-mechanics" className={`${inputClass} min-w-60`} value={sort} onChange={(event) => setSort(event.target.value as MechanicSortOption)}><option value="nextAvailable">Next appointment</option><option value="distance" disabled={!coordinates}>Shortest distance</option><option value="experience">Most experience</option></select></div>
      </div>

      {results.length ? (
        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {results.map((result) => <MechanicCard key={result.mechanic.id} {...result} />)}
        </div>
      ) : (
        <div className="surface-card mt-6 py-16 text-center"><Search className="mx-auto text-forest" size={34} aria-hidden="true" /><h3 className="mt-4 text-xl font-extrabold">No service centers match these filters</h3><p className="mx-auto mt-2 max-w-md text-muted">Change the date, increase the distance or remove some filters.</p><Button className="mt-5" onClick={reset}>Clear filters</Button></div>
      )}
    </section>
  );
}
