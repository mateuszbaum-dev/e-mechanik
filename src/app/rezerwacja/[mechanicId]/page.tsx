import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/booking-form";
import { Badge } from "@/components/ui";
import { getMechanicById } from "@/lib/repository";

export const metadata: Metadata = { title: "Rezerwacja wizyty", description: "Wybierz usługę i wolny termin w serwisie samochodów elektrycznych." };
export const dynamic = "force-dynamic";

export default async function BookingPage({ params }: { params: Promise<{ mechanicId: string }> }) {
  const { mechanicId } = await params;
  const mechanic = await getMechanicById(mechanicId);
  if (!mechanic) notFound();
  return (
    <div className="container-shell py-10 sm:py-14">
      <header className="mb-8 grid items-center gap-5 rounded-[1.5rem] bg-ink p-6 text-white sm:grid-cols-[110px_1fr] sm:p-8">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-mint"><Image src={mechanic.image.url || "/mechanic-placeholder-01.svg"} alt={mechanic.image.alt} fill className="object-cover" sizes="110px" /></div>
        <div><Badge className="bg-lime text-ink">Bezpieczna rezerwacja</Badge><h1 className="mt-3 text-3xl font-extrabold tracking-[-.035em] sm:text-4xl">Umów wizytę w {mechanic.name}</h1><p className="mt-2 text-white/65">{mechanic.location.city} · Termin w strefie Europe/Warsaw</p></div>
      </header>
      <div className="mx-auto max-w-4xl"><BookingForm mechanic={mechanic} /></div>
    </div>
  );
}
