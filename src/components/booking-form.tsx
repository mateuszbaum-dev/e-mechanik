"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarCheck2, CarFront, CheckCircle2, Clock3, Loader2, ShieldCheck, UserRound } from "lucide-react";
import type { Mechanic } from "@/lib/types";
import { Button, Field, inputClass } from "@/components/ui";
import { formatCurrency, formatDateTime } from "@/lib/utils";

type FieldErrors = Record<string, string[] | undefined>;
type Confirmation = { bookingNumber: string; scheduledStart: string; status: string };

export function BookingForm({ mechanic, compact = false }: { mechanic: Mechanic; compact?: boolean }) {
  const slots = useMemo(
    () => mechanic.availabilitySlots.filter((slot) => slot.status === "available" && new Date(slot.startsAt) > new Date()).sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
    [mechanic.availabilitySlots],
  );
  const [slotId, setSlotId] = useState(slots[0]?.id ?? "");
  const [serviceId, setServiceId] = useState(mechanic.services[0]?.id ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const selectedService = mechanic.services.find((service) => service.id === serviceId);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setFieldErrors({});
    const form = new FormData(event.currentTarget);
    const payload = {
      mechanicId: mechanic.id,
      slotId,
      serviceId,
      customerName: form.get("customerName"),
      customerEmail: form.get("customerEmail"),
      customerPhone: form.get("customerPhone"),
      vehicleBrand: form.get("vehicleBrand"),
      vehicleModel: form.get("vehicleModel"),
      vehicleYear: form.get("vehicleYear"),
      registrationNumber: form.get("registrationNumber"),
      problemDescription: form.get("problemDescription"),
      privacyAccepted: form.get("privacyAccepted") === "on",
      termsAccepted: form.get("termsAccepted") === "on",
      website: form.get("website"),
    };

    try {
      const response = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) {
        setFieldErrors(data.fieldErrors ?? {});
        throw new Error(data.error || "We could not create the booking.");
      }
      setConfirmation(data.booking);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We could not create the booking.");
    } finally {
      setLoading(false);
    }
  }

  if (confirmation) {
    return (
      <div className="surface-card p-7 text-center sm:p-10" role="status">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-mint text-forest"><CheckCircle2 size={34} aria-hidden="true" /></div>
        <p className="mt-6 text-sm font-extrabold uppercase tracking-[.18em] text-forest/70">Booking saved</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-[-.035em]">The appointment is yours</h2>
        <p className="mx-auto mt-3 max-w-xl leading-7 text-muted">The service center has received your request. The demo version does not send an email confirmation.</p>
        <dl className="mx-auto mt-7 max-w-lg overflow-hidden rounded-2xl border border-forest/10 text-left">
          <div className="flex justify-between gap-4 border-b border-forest/10 bg-cloud px-5 py-4"><dt className="text-sm text-muted">Booking number</dt><dd className="font-extrabold text-forest">{confirmation.bookingNumber}</dd></div>
          <div className="flex justify-between gap-4 border-b border-forest/10 px-5 py-4"><dt className="text-sm text-muted">Service center</dt><dd className="text-right font-bold">{mechanic.name}</dd></div>
          <div className="flex justify-between gap-4 px-5 py-4"><dt className="text-sm text-muted">Appointment</dt><dd className="text-right font-bold">{formatDateTime(confirmation.scheduledStart)}</dd></div>
        </dl>
        <div className="mt-7 flex flex-wrap justify-center gap-3"><Link className="inline-flex min-h-11 items-center rounded-xl bg-forest px-5 font-bold text-white" href="/mechanics">Back to service centers</Link><Link className="inline-flex min-h-11 items-center rounded-xl border border-forest/20 px-5 font-bold text-forest" href={`/mechanics/${mechanic.slug}`}>Service center profile</Link></div>
      </div>
    );
  }

  return (
    <form className="space-y-7" onSubmit={submit} noValidate>
      <section className="surface-card p-5 sm:p-7" aria-labelledby="booking-step-1">
        <div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-mint text-forest"><CalendarCheck2 size={21} /></span><div><p className="text-xs font-bold uppercase tracking-wider text-forest/65">Step 1</p><h2 id="booking-step-1" className="text-xl font-extrabold">Service and appointment</h2></div></div>
        <Field label="Service type" htmlFor="serviceId" error={fieldErrors.serviceId?.[0]}>
          <select id="serviceId" className={inputClass} value={serviceId} onChange={(event) => setServiceId(event.target.value)} required>{mechanic.services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}</select>
        </Field>
        {selectedService ? <p className="mt-3 rounded-xl bg-cloud p-4 text-sm leading-6 text-muted"><strong className="text-ink">Estimated:</strong> {formatCurrency(selectedService.price.minGross)}–{formatCurrency(selectedService.price.maxGross)}, around {selectedService.standardDurationMinutes} min. The final cost may require diagnostics.</p> : null}
        <fieldset className="mt-5"><legend className="text-sm font-bold">Available date and time</legend>{fieldErrors.slotId?.[0] ? <p className="mt-1 text-sm font-semibold text-red-700" role="alert">{fieldErrors.slotId[0]}</p> : null}{slots.length ? <div className="mt-3 grid gap-2 sm:grid-cols-2">{slots.slice(0, compact ? 6 : 12).map((slot) => <label key={slot.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${slotId === slot.id ? "border-forest bg-mint/60 ring-2 ring-forest/10" : "border-forest/15 hover:bg-cloud"}`}><input className="size-4 accent-forest" type="radio" name="slot" value={slot.id} checked={slotId === slot.id} onChange={() => setSlotId(slot.id)} /><Clock3 size={17} aria-hidden="true" /><span className="text-sm font-bold">{formatDateTime(slot.startsAt)}</span></label>)}</div> : <p className="mt-3 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-900">No appointments are available. Return to search and choose another service center.</p>}</fieldset>
      </section>

      <section className="surface-card p-5 sm:p-7" aria-labelledby="booking-step-2">
        <div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-mint text-forest"><UserRound size={21} /></span><div><p className="text-xs font-bold uppercase tracking-wider text-forest/65">Step 2</p><h2 id="booking-step-2" className="text-xl font-extrabold">Contact details</h2></div></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="customerName" error={fieldErrors.customerName?.[0]}><input id="customerName" name="customerName" className={inputClass} autoComplete="name" required /></Field>
          <Field label="Email address" htmlFor="customerEmail" error={fieldErrors.customerEmail?.[0]}><input id="customerEmail" name="customerEmail" type="email" className={inputClass} autoComplete="email" required /></Field>
          <Field label="Phone number" htmlFor="customerPhone" error={fieldErrors.customerPhone?.[0]}><input id="customerPhone" name="customerPhone" type="tel" className={inputClass} autoComplete="tel" placeholder="e.g. +48 500 000 000" required /></Field>
        </div>
      </section>

      <section className="surface-card p-5 sm:p-7" aria-labelledby="booking-step-3">
        <div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-mint text-forest"><CarFront size={21} /></span><div><p className="text-xs font-bold uppercase tracking-wider text-forest/65">Step 3</p><h2 id="booking-step-3" className="text-xl font-extrabold">Vehicle and issue description</h2></div></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Vehicle brand" htmlFor="vehicleBrand" error={fieldErrors.vehicleBrand?.[0]}><input id="vehicleBrand" name="vehicleBrand" className={inputClass} list="booking-brands" defaultValue={mechanic.vehicleBrands[0]} required /><datalist id="booking-brands">{mechanic.vehicleBrands.map((brand) => <option key={brand}>{brand}</option>)}</datalist></Field>
          <Field label="Vehicle model" htmlFor="vehicleModel" error={fieldErrors.vehicleModel?.[0]}><input id="vehicleModel" name="vehicleModel" className={inputClass} placeholder="e.g. Model 3" required /></Field>
          <Field label="Year of manufacture" htmlFor="vehicleYear" error={fieldErrors.vehicleYear?.[0]}><input id="vehicleYear" name="vehicleYear" type="number" min="1990" max={new Date().getFullYear() + 1} className={inputClass} placeholder="2022" required /></Field>
          <Field label="Registration number (optional)" htmlFor="registrationNumber" error={fieldErrors.registrationNumber?.[0]}><input id="registrationNumber" name="registrationNumber" className={inputClass} maxLength={20} /></Field>
          <Field className="sm:col-span-2" label="Brief description of the issue" htmlFor="problemDescription" error={fieldErrors.problemDescription?.[0]} hint="Do not include sensitive information."><textarea id="problemDescription" name="problemDescription" className={`${inputClass} min-h-32 resize-y`} maxLength={2000} placeholder="Describe the symptoms, dashboard messages or the service you need…" required /></Field>
        </div>
      </section>

      <section className="surface-card p-5 sm:p-7" aria-labelledby="booking-step-4">
        <div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-mint text-forest"><ShieldCheck size={21} /></span><div><p className="text-xs font-bold uppercase tracking-wider text-forest/65">Step 4</p><h2 id="booking-step-4" className="text-xl font-extrabold">Consent and confirmation</h2></div></div>
        <div className="space-y-4">
          <label className="flex items-start gap-3 text-sm leading-6"><input className="mt-1 size-4 shrink-0 accent-forest" type="checkbox" name="privacyAccepted" required /><span>I consent to the processing of my data for this booking and have read the <Link className="font-bold text-forest underline" href="/privacy-policy" target="_blank">privacy policy</Link>. *</span></label>
          {fieldErrors.privacyAccepted?.[0] ? <p className="text-sm font-semibold text-red-700" role="alert">{fieldErrors.privacyAccepted[0]}</p> : null}
          <label className="flex items-start gap-3 text-sm leading-6"><input className="mt-1 size-4 shrink-0 accent-forest" type="checkbox" name="termsAccepted" required /><span>I accept the draft <Link className="font-bold text-forest underline" href="/terms" target="_blank">E-Mechanik terms of service</Link>. *</span></label>
          {fieldErrors.termsAccepted?.[0] ? <p className="text-sm font-semibold text-red-700" role="alert">{fieldErrors.termsAccepted[0]}</p> : null}
          <div className="absolute left-[-9999px]" aria-hidden="true"><label htmlFor="booking-website">Website</label><input id="booking-website" name="website" tabIndex={-1} autoComplete="off" /></div>
        </div>
        {error ? <p className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-800" role="alert">{error}</p> : null}
        <Button className="mt-6 w-full sm:w-auto" type="submit" disabled={loading || !slots.length}>{loading ? <><Loader2 className="mr-2 animate-spin" size={18} />Saving appointment…</> : "Confirm booking"}</Button>
        <p className="mt-3 text-xs leading-5 text-muted">After submitting, you will receive a booking number. The appointment is locked atomically and cannot be booked twice.</p>
      </section>
    </form>
  );
}
