import { ArrowRight, CalendarCheck2, Search, ShieldCheck, Sparkles, Wrench } from "lucide-react";
import { MechanicsExplorer } from "@/components/mechanics-explorer";
import { ButtonLink, SectionHeading } from "@/components/ui";
import { listMechanics } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const mechanics = await listMechanics();

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_80%_20%,#b6f36b_0,transparent_30%),radial-gradient(circle_at_15%_90%,#31b779_0,transparent_26%)]" />
        <div className="container-shell relative py-16 sm:py-24 lg:py-28">
          <div className="max-w-4xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-bold text-lime"><Sparkles size={16} aria-hidden="true" />EV servicing without the guesswork</p>
            <h1 className="text-balance text-4xl font-extrabold leading-[1.05] tracking-[-.05em] sm:text-6xl lg:text-7xl">Find a trusted electric vehicle service center near you</h1>
            <p className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-white/70 sm:text-xl">Compare expertise, supported brands and available appointments. Choose a service center and book online — simply, clearly and without waiting on the phone.</p>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-white/75">
              <span className="flex items-center gap-2"><ShieldCheck className="text-lime" size={19} />Clear profiles</span>
              <span className="flex items-center gap-2"><CalendarCheck2 className="text-lime" size={19} />Online booking</span>
              <span className="flex items-center gap-2"><Wrench className="text-lime" size={19} />EV expertise</span>
            </div>
          </div>
        </div>
      </section>

      <div className="container-shell -mt-8 relative z-10">
        <MechanicsExplorer mechanics={mechanics} compact />
      </div>

      <section className="container-shell py-24" id="jak-to-dziala">
        <SectionHeading eyebrow="Simple booking" title="From a problem to an appointment in three steps" description="We bring the essential information together so you can make a confident choice and book a visit." align="center" />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            { icon: Search, number: "01", title: "Search", text: "Enter your city, vehicle brand, required service and preferred date." },
            { icon: ShieldCheck, number: "02", title: "Compare", text: "Review experience, expertise, services and availability." },
            { icon: CalendarCheck2, number: "03", title: "Book", text: "Choose an available time, enter your vehicle details and receive a booking number." },
          ].map((item) => <article key={item.number} className="surface-card p-7"><div className="flex items-center justify-between"><div className="grid size-12 place-items-center rounded-2xl bg-mint text-forest"><item.icon aria-hidden="true" /></div><span className="text-4xl font-black text-forest/10">{item.number}</span></div><h3 className="mt-6 text-xl font-extrabold">{item.title}</h3><p className="mt-2 leading-7 text-muted">{item.text}</p></article>)}
        </div>
        <div className="mt-9 text-center"><ButtonLink href="/how-it-works" variant="secondary">See how the platform works <ArrowRight className="ml-2" size={17} /></ButtonLink></div>
      </section>

      <section className="bg-cloud py-20">
        <div className="container-shell grid items-center gap-10 lg:grid-cols-[1fr_.8fr]">
          <SectionHeading eyebrow="For service centers" title="Do you run a workshop specializing in EVs?" description="Join E-Mechanik, show real availability and receive structured requests from drivers. Profiles can later be expanded with estimates, reviews and Easy Chat." />
          <div className="surface-card p-7"><p className="text-lg font-extrabold">Submit your service center for verification</p><p className="mt-2 leading-7 text-muted">The form takes about three minutes. In the MVP, submissions go directly to the database and operator panel.</p><ButtonLink className="mt-6" href="/for-mechanics">Join the platform <ArrowRight className="ml-2" size={17} /></ButtonLink></div>
        </div>
      </section>
    </>
  );
}
