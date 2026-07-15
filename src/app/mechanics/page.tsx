import type { Metadata } from "next";
import { MechanicsExplorer } from "@/components/mechanics-explorer";
import { listMechanics } from "@/lib/repository";

export const metadata: Metadata = {
  title: "Find an electric vehicle mechanic",
  description: "Search for an EV service center by city, brand, service, experience, availability and distance.",
  alternates: { canonical: "/mechanics" },
};
export const dynamic = "force-dynamic";

export default async function MechanicsPage() {
  const mechanics = await listMechanics();
  return (
    <>
      <header className="page-hero">
        <div className="container-shell py-14 sm:py-18">
          <p className="text-sm font-extrabold uppercase tracking-[.18em] text-forest/65">E-Mechanik search</p>
          <h1 className="mt-3 max-w-3xl text-balance text-4xl font-extrabold tracking-[-.045em] sm:text-5xl">An EV service center matched to your vehicle</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">Filter by location, expertise, brand and availability. Distance is calculated locally after you grant browser permission.</p>
        </div>
      </header>
      <div className="container-shell py-10"><MechanicsExplorer mechanics={mechanics} /></div>
    </>
  );
}
