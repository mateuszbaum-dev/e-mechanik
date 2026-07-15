import Image from "next/image";
import { BriefcaseBusiness, CalendarDays, MapPin, Navigation, Wrench } from "lucide-react";
import type { Mechanic, AvailabilitySlot } from "@/lib/types";
import { Badge, ButtonLink } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

export function MechanicCard({
  mechanic,
  nextAvailableSlot,
  distanceKm,
}: {
  mechanic: Mechanic;
  nextAvailableSlot: AvailabilitySlot | null;
  distanceKm: number | null;
}) {
  return (
    <article className="surface-card group flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[16/8] overflow-hidden bg-mint/60">
        {mechanic.image.url ? (
          <Image
            src={mechanic.image.url}
            alt={mechanic.image.alt}
            fill
            className="object-cover transition duration-500 group-hover:scale-[1.025]"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="grid h-full place-items-center text-4xl font-extrabold text-forest" aria-label={mechanic.image.alt}>{mechanic.image.initials}</div>
        )}
        <div className="absolute left-4 top-4 flex gap-2">
          {mechanic.isFeatured ? <Badge className="bg-white shadow-sm">Featured profile</Badge> : null}
          {mechanic.isDemo ? <Badge className="bg-ink text-white">Demo data</Badge> : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div>
          <h3 className="text-xl font-extrabold tracking-[-.025em] text-ink">{mechanic.name}</h3>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5"><MapPin size={16} aria-hidden="true" />{mechanic.location.city}</span>
            {distanceKm !== null ? <span className="inline-flex items-center gap-1.5"><Navigation size={16} aria-hidden="true" />{distanceKm.toFixed(distanceKm < 10 ? 1 : 0)} km</span> : null}
            <span className="inline-flex items-center gap-1.5"><BriefcaseBusiness size={16} aria-hidden="true" />{mechanic.yearsExperience} years of experience</span>
          </div>
        </div>

        <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted">{mechanic.shortDescription}</p>

        <div className="mt-4 flex flex-wrap gap-2" aria-label="Main areas of expertise">
          {mechanic.specializations.slice(0, 3).map((item) => <Badge key={item}>{item}</Badge>)}
        </div>

        <dl className="mt-5 space-y-3 border-t border-forest/10 pt-4 text-sm">
          <div className="flex gap-3">
            <Wrench className="mt-0.5 shrink-0 text-forest" size={17} aria-hidden="true" />
            <div><dt className="sr-only">Supported brands</dt><dd className="line-clamp-2 text-muted"><strong className="text-ink">Brands:</strong> {mechanic.vehicleBrands.slice(0, 5).join(", ")}</dd></div>
          </div>
          <div className="flex gap-3">
            <CalendarDays className="mt-0.5 shrink-0 text-forest" size={17} aria-hidden="true" />
            <div><dt className="sr-only">Next appointment</dt><dd className="text-muted"><strong className="text-ink">Next appointment:</strong> {nextAvailableSlot ? formatDateTime(nextAvailableSlot.startsAt) : "ask the service center"}</dd></div>
          </div>
        </dl>

        <div className="mt-auto grid grid-cols-2 gap-3 pt-6">
          <ButtonLink href={`/mechanics/${mechanic.slug}`} variant="secondary" className="px-3">View profile</ButtonLink>
          <ButtonLink href={`/booking/${mechanic.id}`} className="px-3">Book a visit</ButtonLink>
        </div>
      </div>
    </article>
  );
}
