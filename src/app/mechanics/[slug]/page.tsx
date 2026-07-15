import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarClock, CarFront, Clock3, ExternalLink, Mail, MapPin, MessageCircleMore, Phone, ShieldCheck, Star, Wrench } from "lucide-react";
import { BookingForm } from "@/components/booking-form";
import { Badge, ButtonLink } from "@/components/ui";
import { getMechanicBySlug } from "@/lib/repository";
import { formatCurrency, formatDateTime } from "@/lib/utils";

type PageProps = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const mechanic = await getMechanicBySlug(slug);
  if (!mechanic) return { title: "Service center not found" };
  return { title: mechanic.name, description: mechanic.shortDescription, alternates: { canonical: `/mechanics/${mechanic.slug}` } };
}

export default async function MechanicProfilePage({ params }: PageProps) {
  const { slug } = await params;
  const mechanic = await getMechanicBySlug(slug);
  if (!mechanic) notFound();
  const slots = mechanic.availabilitySlots
    .filter((slot) => slot.status === "available" && new Date(slot.startsAt) > new Date())
    .sort((left, right) => left.startsAt.localeCompare(right.startsAt))
    .slice(0, 8);
  const osmUrl = `https://www.openstreetmap.org/?mlat=${mechanic.location.latitude}&mlon=${mechanic.location.longitude}#map=13/${mechanic.location.latitude}/${mechanic.location.longitude}`;

  return (
    <>
      <header className="page-hero">
        <div className="container-shell py-10">
          <Link className="text-sm font-bold text-forest hover:underline" href="/mechanics">← Back to results</Link>
          <div className="mt-6 grid items-center gap-7 lg:grid-cols-[280px_1fr]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.35rem] border border-forest/10 bg-mint shadow-card"><Image src={mechanic.image.url || "/mechanic-placeholder-01.svg"} alt={mechanic.image.alt} fill className="object-cover" priority sizes="280px" /></div>
            <div>
              <div className="flex flex-wrap gap-2">{mechanic.isDemo ? <Badge className="bg-ink text-white">Fictional demo profile</Badge> : null}{mechanic.acceptsNewClients ? <Badge>Accepting new customers</Badge> : null}</div>
              <h1 className="mt-4 text-balance text-4xl font-extrabold tracking-[-.045em] sm:text-5xl">{mechanic.name}</h1>
              <p className="mt-3 flex items-center gap-2 text-muted"><MapPin size={19} aria-hidden="true" />{mechanic.location.city}, {mechanic.location.voivodeship}</p>
              <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">{mechanic.shortDescription}</p>
              <div className="mt-6 flex flex-wrap gap-3"><ButtonLink href={`/booking/${mechanic.id}`}>Book an appointment</ButtonLink><a className="inline-flex min-h-11 items-center rounded-xl border border-forest/20 bg-white px-5 text-sm font-bold text-forest" href={`tel:${mechanic.contact.phone}`}><Phone className="mr-2" size={17} />Call</a></div>
            </div>
          </div>
        </div>
      </header>

      <div className="container-shell grid gap-8 py-12 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          <section className="surface-card p-6 sm:p-8"><h2 className="text-2xl font-extrabold">About the service center</h2><p className="mt-4 whitespace-pre-line leading-8 text-muted">{mechanic.description}</p><div className="mt-6 grid gap-4 sm:grid-cols-2"><div className="rounded-2xl bg-cloud p-5"><ShieldCheck className="text-forest" aria-hidden="true" /><p className="mt-3 text-sm text-muted">Experience</p><p className="text-xl font-extrabold">{mechanic.yearsExperience} years in the industry</p></div><div className="rounded-2xl bg-cloud p-5"><CarFront className="text-forest" aria-hidden="true" /><p className="mt-3 text-sm text-muted">Supported brands</p><p className="font-bold leading-7">{mechanic.vehicleBrands.join(", ")}</p></div></div></section>

          <section className="surface-card p-6 sm:p-8"><h2 className="flex items-center gap-3 text-2xl font-extrabold"><Wrench className="text-forest" />Services and estimated costs</h2><p className="mt-2 text-sm leading-6 text-muted">Prices are for demonstration only and do not constitute an offer. The exact price depends on the diagnosis, model and parts availability, among other factors.</p><div className="mt-5 divide-y divide-forest/10">{mechanic.services.map((service) => <article key={service.id} className="grid gap-3 py-5 sm:grid-cols-[1fr_auto]"><div><h3 className="font-extrabold">{service.name}</h3><p className="mt-1 text-sm leading-6 text-muted">{service.description}</p><div className="mt-3 flex flex-wrap gap-2">{service.requiresInitialDiagnosis ? <Badge>Diagnostics required</Badge> : null}{service.partsLeadTime ? <Badge>Parts lead time: {service.partsLeadTime.minDays}–{service.partsLeadTime.maxDays} days</Badge> : null}</div></div><div className="sm:text-right"><p className="font-extrabold text-forest">{formatCurrency(service.price.minGross)}–{formatCurrency(service.price.maxGross)}</p><p className="mt-1 text-xs text-muted">approx. {service.standardDurationMinutes} min{service.additionalDiagnosticMinutes ? ` + ${service.additionalDiagnosticMinutes} min diagnostics` : ""}</p></div></article>)}</div></section>

          <section className="surface-card p-6 sm:p-8"><h2 className="flex items-center gap-3 text-2xl font-extrabold"><CalendarClock className="text-forest" />Next available appointments</h2>{slots.length ? <div className="mt-5 grid gap-3 sm:grid-cols-2">{slots.map((slot) => <div key={slot.id} className="flex items-center gap-3 rounded-xl border border-forest/10 p-4"><Clock3 className="text-forest" size={19} /><span className="text-sm font-bold">{formatDateTime(slot.startsAt)}</span></div>)}</div> : <p className="mt-4 text-muted">No available appointments have been published.</p>}<ButtonLink href={`/booking/${mechanic.id}`} className="mt-5">Choose an appointment</ButtonLink></section>

          <section className="grid gap-5 sm:grid-cols-2"><div className="surface-card p-6"><MessageCircleMore className="text-forest" /><h2 className="mt-4 text-xl font-extrabold">Easy Chat — coming soon</h2><p className="mt-2 text-sm leading-6 text-muted">Quick questions about model support, battery diagnostics, customer-supplied parts and courtesy cars.</p></div><div className="surface-card p-6"><Star className="text-forest" /><h2 className="mt-4 text-xl font-extrabold">Reviews — coming soon</h2><p className="mt-2 text-sm leading-6 text-muted">We do not publish fictional ratings. Reviews will launch with verified customer accounts.</p></div></section>

          <section id="booking" className="scroll-mt-28"><div className="mb-5"><h2 className="text-3xl font-extrabold">Book an appointment</h2><p className="mt-2 text-muted">Choose a service and one of the available times.</p></div><BookingForm mechanic={mechanic} compact /></section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <section className="surface-card p-6"><h2 className="text-lg font-extrabold">Location and contact</h2><address className="mt-4 space-y-3 not-italic text-sm leading-6 text-muted"><p className="flex gap-2"><MapPin className="mt-0.5 shrink-0 text-forest" size={18} />{mechanic.location.addressLine1}<br />{mechanic.location.postalCode} {mechanic.location.city}</p><p><a className="flex items-center gap-2 font-bold text-forest hover:underline" href={`tel:${mechanic.contact.phone}`}><Phone size={18} />{mechanic.contact.phone}</a></p><p><a className="flex items-center gap-2 font-bold text-forest hover:underline" href={`mailto:${mechanic.contact.email}`}><Mail size={18} />{mechanic.contact.email}</a></p></address><div className="mt-5 grid min-h-36 place-items-center rounded-2xl bg-[radial-gradient(circle_at_center,#dff7eb_0,#f5f8f6_70%)] p-5 text-center"><MapPin className="text-forest" size={30} /><p className="mt-2 text-xs text-muted">Approximate demo location</p><a className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-forest underline" href={osmUrl} target="_blank" rel="noreferrer">Open OpenStreetMap <ExternalLink size={14} /></a></div></section>
          <section className="surface-card p-6"><h2 className="text-lg font-extrabold">Opening hours</h2><dl className="mt-4 space-y-2 text-sm">{mechanic.openingHours.map((entry) => <div key={entry.dayOfWeek} className="flex justify-between gap-4"><dt className="text-muted">{entry.dayLabel}</dt><dd className="font-bold">{entry.isClosed ? "closed" : `${entry.opensAt}–${entry.closesAt}`}</dd></div>)}</dl></section>
          <section className="surface-card p-6"><h2 className="text-lg font-extrabold">Areas of expertise</h2><div className="mt-4 flex flex-wrap gap-2">{mechanic.specializations.map((item) => <Badge key={item}>{item}</Badge>)}</div></section>
        </aside>
      </div>
    </>
  );
}
