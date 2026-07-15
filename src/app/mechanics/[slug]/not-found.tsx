import { ButtonLink } from "@/components/ui";

export default function MechanicNotFound() {
  return <div className="container-shell py-24 text-center"><p className="text-sm font-bold uppercase tracking-wider text-forest">404</p><h1 className="mt-3 text-4xl font-extrabold">Service center not found</h1><p className="mt-3 text-muted">The profile may have been disabled or the address is incorrect.</p><ButtonLink className="mt-6" href="/mechanics">View available service centers</ButtonLink></div>;
}
