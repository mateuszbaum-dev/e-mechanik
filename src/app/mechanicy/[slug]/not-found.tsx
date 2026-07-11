import { ButtonLink } from "@/components/ui";

export default function MechanicNotFound() {
  return <div className="container-shell py-24 text-center"><p className="text-sm font-bold uppercase tracking-wider text-forest">404</p><h1 className="mt-3 text-4xl font-extrabold">Nie znaleziono serwisu</h1><p className="mt-3 text-muted">Profil mógł zostać wyłączony albo adres jest nieprawidłowy.</p><ButtonLink className="mt-6" href="/mechanicy">Zobacz dostępne serwisy</ButtonLink></div>;
}
