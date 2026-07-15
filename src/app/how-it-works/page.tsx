import type { Metadata } from "next";
import {
  ArrowRight,
  CalendarCheck2,
  CarFront,
  CheckCircle2,
  ClipboardCheck,
  LocateFixed,
  Search,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { ButtonLink, SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "How E-Mechanik works",
  description:
    "Learn how to find an electric vehicle service center, compare offers and securely book an available appointment online.",
  alternates: { canonical: "/how-it-works" },
};

const steps = [
  {
    icon: Search,
    number: "01",
    title: "Tell us what you need",
    description:
      "Enter a city or postcode, choose the vehicle brand, service type and preferred date. You can also share your location with the browser once.",
  },
  {
    icon: ClipboardCheck,
    number: "02",
    title: "Compare service centers",
    description:
      "Review expertise, supported brands, experience, estimated costs, service duration and the next available appointments.",
  },
  {
    icon: CalendarCheck2,
    number: "03",
    title: "Book an appointment",
    description:
      "Choose a service and time, then enter your contact details and basic vehicle information. You will receive a booking number after saving.",
  },
];

const comparisonPoints = [
  "location and distance from your position",
  "EV expertise and supported brands",
  "service range and initial diagnostic requirements",
  "estimated price range and expected duration",
  "next available appointments in the Europe/Warsaw time zone",
  "years of experience and service center amenities",
];

const faq = [
  {
    question: "Do I have to share my location?",
    answer:
      "No. You can search by city or postcode. If you allow geolocation, the coordinates are used in your browser only to calculate approximate distances.",
  },
  {
    question: "Is the booking confirmed by the service center immediately?",
    answer:
      "After you submit the form, the appointment is reserved and the booking receives the “new” status. The service center or operator can then change it to “confirmed”, “completed” or “cancelled”.",
  },
  {
    question: "Are the listed prices final?",
    answer:
      "No. Price ranges in the MVP are estimates. The final cost may depend on the diagnosis, vehicle version, scope of work and parts availability.",
  },
  {
    question: "Are the displayed reviews genuine?",
    answer:
      "The demo does not publish reviews or ratings. This module will appear only after customer accounts and verification are implemented.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <header className="page-hero">
        <div className="container-shell py-14 sm:py-20">
          <p className="text-sm font-extrabold uppercase tracking-[.18em] text-forest/65">
            A simple route to EV servicing
          </p>
          <h1 className="mt-3 max-w-4xl text-balance text-4xl font-extrabold tracking-[-.045em] sm:text-6xl">
            From search to booking in just a few minutes
          </h1>
          <p className="mt-5 max-w-3xl text-pretty text-lg leading-8 text-muted">
            E-Mechanik organizes the essential information about electric vehicle service centers and lets you choose an available appointment without waiting on the phone.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/mechanics">
              Find a mechanic <ArrowRight className="ml-2" size={17} aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/for-mechanics" variant="secondary">
              Submit your service center
            </ButtonLink>
          </div>
        </div>
      </header>

      <section className="container-shell py-16 sm:py-24" aria-labelledby="steps-heading">
        <div id="steps-heading">
          <SectionHeading
            eyebrow="Three steps"
            title="How booking works"
            description="Each step shows only the information needed to make a decision and book an appointment."
            align="center"
          />
        </div>
        <ol className="mt-12 grid gap-6 lg:grid-cols-3">
          {steps.map((step) => (
            <li key={step.number} className="surface-card relative p-7">
              <div className="flex items-center justify-between">
                <span className="grid size-12 place-items-center rounded-2xl bg-mint text-forest">
                  <step.icon aria-hidden="true" />
                </span>
                <span className="text-4xl font-black text-forest/10" aria-hidden="true">
                  {step.number}
                </span>
              </div>
              <h2 className="mt-6 text-xl font-extrabold">{step.title}</h2>
              <p className="mt-3 leading-7 text-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-cloud py-16 sm:py-20" aria-labelledby="comparison-heading">
        <div className="container-shell grid items-center gap-10 lg:grid-cols-[.9fr_1.1fr]">
          <div>
            <SectionHeading
              eyebrow="An informed choice"
              title="Information you can compare"
              description="Profiles share a common structure, making it easier to decide which service center fits your vehicle's needs."
            />
            <ButtonLink className="mt-7" href="/mechanics" variant="secondary">
              Open search
            </ButtonLink>
          </div>
          <ul className="surface-card grid gap-3 p-6 sm:grid-cols-2 sm:p-8">
            {comparisonPoints.map((point) => (
              <li key={point} className="flex gap-3 rounded-xl bg-cloud p-4 text-sm font-semibold leading-6 text-ink">
                <CheckCircle2 className="mt-0.5 shrink-0 text-forest" size={19} aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-shell py-16 sm:py-24" aria-labelledby="details-heading">
        <div id="details-heading">
          <SectionHeading
            eyebrow="Clear rules"
            title="What happens behind the scenes"
            description="The MVP reduces unnecessary steps and protects appointments from double booking."
          />
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <article className="surface-card p-7">
            <LocateFixed className="text-forest" aria-hidden="true" />
            <h2 className="mt-5 text-xl font-extrabold">Distance without a paid map</h2>
            <p className="mt-3 leading-7 text-muted">
              With your permission, the browser gets your current position and the application calculates straight-line distances to service centers locally. You can always choose a city manually instead.
            </p>
          </article>
          <article className="surface-card p-7">
            <ShieldCheck className="text-forest" aria-hidden="true" />
            <h2 className="mt-5 text-xl font-extrabold">One appointment, one booking</h2>
            <p className="mt-3 leading-7 text-muted">
              Saving a booking and reserving its appointment happen together. If someone else was faster, the application will not create a duplicate and will ask you to choose another time.
            </p>
          </article>
          <article className="surface-card p-7">
            <CarFront className="text-forest" aria-hidden="true" />
            <h2 className="mt-5 text-xl font-extrabold">Details the service center needs</h2>
            <p className="mt-3 leading-7 text-muted">
              The form collects contact details, vehicle brand, model and year, plus a brief issue description. The registration number remains optional.
            </p>
          </article>
          <article className="surface-card p-7">
            <Wrench className="text-forest" aria-hidden="true" />
            <h2 className="mt-5 text-xl font-extrabold">Service centers manage availability</h2>
            <p className="mt-3 leading-7 text-muted">
              An authorized administrator can add service centers and appointments, edit profiles and manage booking statuses without changing application code.
            </p>
          </article>
        </div>
      </section>

      <section className="container-shell pb-16 sm:pb-24" aria-labelledby="demo-heading">
        <div className="rounded-[1.35rem] border border-amber-300 bg-amber-50 p-6 sm:p-8">
          <div className="flex gap-4">
            <ShieldCheck className="mt-1 shrink-0 text-amber-800" aria-hidden="true" />
            <div>
              <h2 id="demo-heading" className="text-xl font-extrabold text-amber-950">
                Important demo notice
              </h2>
              <p className="mt-2 max-w-4xl leading-7 text-amber-950/80">
                All service centers and contact details shown in demo mode are fictional. Do not submit real sensitive data or details of actual faults until the operator configures a production database and publishes verified profiles.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cloud py-16 sm:py-20" aria-labelledby="faq-heading">
        <div className="container-shell max-w-4xl">
          <h2 id="faq-heading" className="text-3xl font-extrabold tracking-[-.035em] sm:text-4xl">
            Frequently asked questions
          </h2>
          <div className="mt-8 space-y-4">
            {faq.map((item) => (
              <details key={item.question} className="surface-card group p-5 open:shadow-lift">
                <summary className="cursor-pointer list-none pr-8 font-extrabold text-ink marker:content-none">
                  {item.question}
                </summary>
                <p className="mt-4 border-t border-forest/10 pt-4 leading-7 text-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="container-shell py-16 text-center sm:py-24" aria-labelledby="cta-heading">
        <CalendarCheck2 className="mx-auto text-forest" size={36} aria-hidden="true" />
        <h2 id="cta-heading" className="mx-auto mt-5 max-w-2xl text-balance text-3xl font-extrabold tracking-[-.035em] sm:text-4xl">
          View available service centers and choose a convenient appointment
        </h2>
        <p className="mx-auto mt-4 max-w-xl leading-7 text-muted">
          Search works without an account and shows availability immediately.
        </p>
        <ButtonLink className="mt-7" href="/mechanics">
          Start searching <ArrowRight className="ml-2" size={17} aria-hidden="true" />
        </ButtonLink>
      </section>
    </>
  );
}
