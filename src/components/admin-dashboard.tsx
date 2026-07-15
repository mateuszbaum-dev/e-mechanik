"use client";

import { useState } from "react";
import { CalendarPlus, LayoutDashboard, Loader2, LogOut, Pencil, Plus, Save, Trash2, Wrench } from "lucide-react";
import type { Mechanic, MechanicService } from "@/lib/types";
import type { BookingRecord, BookingStatus } from "@/lib/repository";
import { Button, Badge, inputClass } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { toWarsawDateTimeIso } from "@/lib/demo-data";

type Tab = "mechanics" | "services" | "slots" | "bookings";
const statusLabels: Record<BookingStatus, string> = { new: "new", confirmed: "confirmed", completed: "completed", cancelled: "cancelled" };

async function api(url: string, init?: RequestInit) {
  const response = await fetch(url, init);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "The operation failed.");
  return data;
}

export function AdminDashboard({ initialMechanics, initialBookings }: { initialMechanics: Mechanic[]; initialBookings: BookingRecord[] }) {
  const [tab, setTab] = useState<Tab>("mechanics");
  const [mechanics, setMechanics] = useState(initialMechanics);
  const [bookings, setBookings] = useState(initialBookings);
  const [selectedMechanicId, setSelectedMechanicId] = useState(initialMechanics[0]?.id ?? "");
  const [editing, setEditing] = useState<Mechanic | null | "new">(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const selectedMechanic = mechanics.find((item) => item.id === selectedMechanicId);

  async function refreshMechanics() {
    const data = await api("/api/admin/mechanics");
    setMechanics(data.mechanics);
  }
  function begin() { setLoading(true); setError(""); setMessage(""); }
  function done(messageText: string) { setLoading(false); setMessage(messageText); }
  function failed(caught: unknown) { setLoading(false); setError(caught instanceof Error ? caught.message : "The operation failed."); }

  async function logout() { await api("/api/admin/session", { method: "DELETE" }); window.location.reload(); }

  async function saveMechanic(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); begin(); const form = new FormData(event.currentTarget);
    const current = editing !== "new" ? editing : null;
    const payload = {
      id: current?.id, name: form.get("name"), slug: form.get("slug"), shortDescription: form.get("shortDescription"), description: form.get("description"),
      city: form.get("city"), postalCode: form.get("postalCode"), addressLine1: form.get("addressLine1"), voivodeship: form.get("voivodeship"),
      latitude: form.get("latitude"), longitude: form.get("longitude"), yearsExperience: form.get("yearsExperience"),
      specializations: String(form.get("specializations") || "").split(",").map((value) => value.trim()).filter(Boolean),
      vehicleBrands: String(form.get("vehicleBrands") || "").split(",").map((value) => value.trim()).filter(Boolean),
      email: form.get("email"), phone: form.get("phone"), imageUrl: form.get("imageUrl"), status: form.get("status"),
    };
    try { const data = await api("/api/admin/mechanics", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }); await refreshMechanics(); setSelectedMechanicId(data.mechanic.id); setEditing(null); done("Service center saved."); } catch (caught) { failed(caught); }
  }

  async function saveSlot(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); begin(); const formElement = event.currentTarget; const form = new FormData(formElement); const start = String(form.get("startsAt")); const end = String(form.get("endsAt"));
    try { const [startDate, startTime] = start.split("T"); const [endDate, endTime] = end.split("T"); await api("/api/admin/slots", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mechanicId: selectedMechanicId, startsAt: toWarsawDateTimeIso(startDate, startTime), endsAt: toWarsawDateTimeIso(endDate, endTime) }) }); await refreshMechanics(); formElement.reset(); done("Appointment added."); } catch (caught) { failed(caught); }
  }

  async function deleteSlot(slotId: string) { if (!confirm("Delete this available appointment?")) return; begin(); try { await api(`/api/admin/slots?slotId=${encodeURIComponent(slotId)}`, { method: "DELETE" }); await refreshMechanics(); done("Appointment deleted."); } catch (caught) { failed(caught); } }

  async function updateStatus(bookingId: string, status: BookingStatus) { begin(); try { await api("/api/admin/bookings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId, status }) }); setBookings((items) => items.map((item) => item.id === bookingId ? { ...item, status } : item)); await refreshMechanics(); done("Booking status updated."); } catch (caught) { failed(caught); } }

  async function saveService(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); begin(); const formElement = event.currentTarget; const form = new FormData(formElement);
    const payload = { mechanicId: selectedMechanicId, name: form.get("name"), slug: form.get("slug"), category: form.get("category"), description: form.get("description"), priceMinGross: form.get("priceMinGross"), priceMaxGross: form.get("priceMaxGross"), standardDurationMinutes: form.get("standardDurationMinutes"), additionalDiagnosticMinutes: form.get("additionalDiagnosticMinutes"), partsLeadTimeMinDays: null, partsLeadTimeMaxDays: null, requiresInitialDiagnosis: form.get("requiresInitialDiagnosis") === "on" };
    try { await api("/api/admin/services", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }); await refreshMechanics(); formElement.reset(); done("Service added."); } catch (caught) { failed(caught); }
  }

  async function deleteService(service: MechanicService) { if (!selectedMechanic || !confirm(`Delete service “${service.name}”?`)) return; begin(); try { await api(`/api/admin/services?mechanicId=${encodeURIComponent(selectedMechanic.id)}&serviceId=${encodeURIComponent(service.id)}`, { method: "DELETE" }); await refreshMechanics(); done("Service deleted."); } catch (caught) { failed(caught); } }

  const tabs: { id: Tab; label: string; icon: typeof Wrench }[] = [
    { id: "mechanics", label: "Service centers", icon: LayoutDashboard }, { id: "services", label: "Services", icon: Wrench }, { id: "slots", label: "Appointments", icon: CalendarPlus }, { id: "bookings", label: "Bookings", icon: Save },
  ];

  return <div><div className="flex flex-col gap-5 border-b border-forest/10 pb-6 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-extrabold uppercase tracking-wider text-forest/65">E-Mechanik</p><h1 className="text-3xl font-extrabold">Admin panel</h1></div><Button variant="secondary" onClick={logout}><LogOut className="mr-2" size={17} />Sign out</Button></div><nav className="mt-6 flex gap-2 overflow-x-auto pb-2" aria-label="Panel sections">{tabs.map((item) => <button key={item.id} onClick={() => { setTab(item.id); setEditing(null); setError(""); setMessage(""); }} className={`inline-flex min-h-11 shrink-0 items-center rounded-xl px-4 text-sm font-bold ${tab === item.id ? "bg-forest text-white" : "bg-cloud text-forest"}`}><item.icon className="mr-2" size={17} />{item.label}</button>)}</nav>{message ? <p className="mt-5 rounded-xl bg-mint p-4 text-sm font-bold text-forest" role="status">{message}</p> : null}{error ? <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-bold text-red-800" role="alert">{error}</p> : null}{loading ? <p className="mt-4 flex items-center gap-2 text-sm font-bold text-muted"><Loader2 className="animate-spin" size={17} />Saving changes…</p> : null}

  {tab === "mechanics" ? <section className="mt-6">{editing ? <MechanicEditor mechanic={editing === "new" ? null : editing} onSubmit={saveMechanic} onCancel={() => setEditing(null)} loading={loading} /> : <><div className="mb-5 flex items-center justify-between"><h2 className="text-2xl font-extrabold">Service centers ({mechanics.length})</h2><Button onClick={() => setEditing("new")}><Plus className="mr-2" size={17} />Add service center</Button></div><div className="grid gap-4 md:grid-cols-2">{mechanics.map((mechanic) => <article key={mechanic.id} className="surface-card p-5"><div className="flex items-start justify-between gap-4"><div><div className="flex flex-wrap gap-2"><Badge>{mechanic.location.city}</Badge><Badge className={mechanic.status === "active" ? "" : "bg-slate-200 text-slate-700"}>{mechanic.status === "active" ? "active" : "inactive"}</Badge></div><h3 className="mt-3 text-lg font-extrabold">{mechanic.name}</h3><p className="mt-1 text-sm text-muted">{mechanic.services.length} services · {mechanic.availabilitySlots.filter((slot) => slot.status === "available").length} available appointments</p></div><Button variant="secondary" className="px-3" onClick={() => setEditing(mechanic)} aria-label={`Edit ${mechanic.name}`}><Pencil size={16} /></Button></div></article>)}</div></>}</section> : null}

  {tab === "services" ? <section className="mt-6 grid gap-7 lg:grid-cols-[.8fr_1.2fr]"><div><h2 className="text-2xl font-extrabold">Service center services</h2><MechanicSelect mechanics={mechanics} value={selectedMechanicId} onChange={setSelectedMechanicId} /><div className="mt-5 space-y-3">{selectedMechanic?.services.map((service) => <div key={service.id} className="surface-card flex items-start justify-between gap-3 p-4"><div><p className="font-extrabold">{service.name}</p><p className="mt-1 text-xs text-muted">{service.price.minGross}–{service.price.maxGross} PLN · {service.standardDurationMinutes} min</p></div><Button variant="danger" className="min-h-9 px-3 py-1" onClick={() => deleteService(service)} aria-label={`Delete ${service.name}`}><Trash2 size={15} /></Button></div>)}</div></div><ServiceEditor onSubmit={saveService} loading={loading} /></section> : null}

  {tab === "slots" ? <section className="mt-6 grid gap-7 lg:grid-cols-[.8fr_1.2fr]"><div><h2 className="text-2xl font-extrabold">Available appointments</h2><MechanicSelect mechanics={mechanics} value={selectedMechanicId} onChange={setSelectedMechanicId} /><div className="mt-5 max-h-[600px] space-y-2 overflow-y-auto">{selectedMechanic?.availabilitySlots.filter((slot) => new Date(slot.startsAt) > new Date()).sort((a,b)=>a.startsAt.localeCompare(b.startsAt)).map((slot) => <div key={slot.id} className="surface-card flex items-center justify-between gap-3 p-4"><div><p className="text-sm font-bold">{formatDateTime(slot.startsAt)}</p><Badge className={slot.status === "available" ? "mt-2" : "mt-2 bg-slate-200 text-slate-700"}>{slot.status === "available" ? "available" : "booked"}</Badge></div>{slot.status === "available" ? <Button variant="danger" className="min-h-9 px-3 py-1" onClick={() => deleteSlot(slot.id)}><Trash2 size={15} /></Button> : null}</div>)}</div></div><form className="surface-card h-fit p-6" onSubmit={saveSlot}><h3 className="text-xl font-extrabold">Add appointment</h3><p className="mt-2 text-sm text-muted">Times are interpreted in the Europe/Warsaw time zone.</p><label className="mt-5 block text-sm font-bold" htmlFor="slot-start">Start</label><input id="slot-start" name="startsAt" type="datetime-local" className={`${inputClass} mt-1.5`} required /><label className="mt-4 block text-sm font-bold" htmlFor="slot-end">End</label><input id="slot-end" name="endsAt" type="datetime-local" className={`${inputClass} mt-1.5`} required /><Button className="mt-5" type="submit" disabled={loading || !selectedMechanicId}><CalendarPlus className="mr-2" size={17} />Add appointment</Button></form></section> : null}

  {tab === "bookings" ? <section className="mt-6"><h2 className="text-2xl font-extrabold">Bookings ({bookings.length})</h2>{bookings.length ? <div className="mt-5 overflow-x-auto rounded-2xl border border-forest/10"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-cloud"><tr><th className="p-4">Number / appointment</th><th className="p-4">Customer</th><th className="p-4">Vehicle</th><th className="p-4">Service center and service</th><th className="p-4">Status</th></tr></thead><tbody className="divide-y divide-forest/10">{bookings.map((booking) => <tr key={booking.id}><td className="p-4"><strong>{booking.bookingNumber}</strong><br/><span className="text-muted">{formatDateTime(booking.scheduledStart)}</span></td><td className="p-4">{booking.customerName}<br/><a className="text-forest underline" href={`mailto:${booking.customerEmail}`}>{booking.customerEmail}</a></td><td className="p-4">{booking.vehicleBrand} {booking.vehicleModel}<br/><span className="text-muted">{booking.vehicleYear}</span></td><td className="p-4">{booking.mechanicName}<br/><span className="text-muted">{booking.serviceName}</span></td><td className="p-4"><select className={inputClass} value={booking.status} onChange={(event) => updateStatus(booking.id, event.target.value as BookingStatus)}><option value="new">new</option><option value="confirmed">confirmed</option><option value="completed">completed</option><option value="cancelled">cancelled</option></select><span className="sr-only">{statusLabels[booking.status]}</span></td></tr>)}</tbody></table></div> : <div className="surface-card mt-5 p-10 text-center text-muted">No bookings yet. A test booking will appear here.</div>}</section> : null}</div>;
}

function MechanicSelect({ mechanics, value, onChange }: { mechanics: Mechanic[]; value: string; onChange: (value: string) => void }) { return <select className={`${inputClass} mt-4`} value={value} onChange={(event) => onChange(event.target.value)}>{mechanics.map((mechanic) => <option key={mechanic.id} value={mechanic.id}>{mechanic.name}</option>)}</select>; }

function MechanicEditor({ mechanic, onSubmit, onCancel, loading }: { mechanic: Mechanic | null; onSubmit: (event: React.FormEvent<HTMLFormElement>) => void; onCancel: () => void; loading: boolean }) {
  const defaults = mechanic;
  return <form className="surface-card p-5 sm:p-7" onSubmit={onSubmit}><div className="flex items-center justify-between"><h2 className="text-2xl font-extrabold">{mechanic ? "Edit service center" : "New service center"}</h2><Button variant="ghost" type="button" onClick={onCancel}>Cancel</Button></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><AdminField label="Name" name="name" defaultValue={defaults?.name} /><AdminField label="Slug" name="slug" defaultValue={defaults?.slug} placeholder="e.g. my-service-warsaw" /><AdminField label="City" name="city" defaultValue={defaults?.location.city} /><AdminField label="Postcode" name="postalCode" defaultValue={defaults?.location.postalCode} placeholder="00-001" /><AdminField label="Address" name="addressLine1" defaultValue={defaults?.location.addressLine1} /><AdminField label="Province" name="voivodeship" defaultValue={defaults?.location.voivodeship} /><AdminField label="Latitude" name="latitude" type="number" step="any" defaultValue={defaults?.location.latitude} /><AdminField label="Longitude" name="longitude" type="number" step="any" defaultValue={defaults?.location.longitude} /><AdminField label="Years of experience" name="yearsExperience" type="number" defaultValue={defaults?.yearsExperience ?? 0} /><AdminField label="Email" name="email" type="email" defaultValue={defaults?.contact.email} /><AdminField label="Phone" name="phone" defaultValue={defaults?.contact.phone} /><AdminField label="Logo/image — URL or /file.svg" name="imageUrl" defaultValue={defaults?.image.url ?? ""} /><AdminField className="sm:col-span-2" label="Areas of expertise (comma-separated)" name="specializations" defaultValue={defaults?.specializations.join(", ")} /><AdminField className="sm:col-span-2" label="Brands (comma-separated)" name="vehicleBrands" defaultValue={defaults?.vehicleBrands.join(", ")} /><label className="sm:col-span-2 text-sm font-bold">Short description<textarea name="shortDescription" className={`${inputClass} mt-1.5 min-h-20`} defaultValue={defaults?.shortDescription} required /></label><label className="sm:col-span-2 text-sm font-bold">Full description<textarea name="description" className={`${inputClass} mt-1.5 min-h-36`} defaultValue={defaults?.description} required /></label><label className="text-sm font-bold">Status<select name="status" className={`${inputClass} mt-1.5`} defaultValue={defaults?.status ?? "active"}><option value="active">active</option><option value="inactive">inactive</option></select></label></div><Button className="mt-6" type="submit" disabled={loading}><Save className="mr-2" size={17} />Save service center</Button></form>;
}

function AdminField({ label, name, className = "", ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string }) { return <label className={`text-sm font-bold ${className}`}>{label}<input name={name} className={`${inputClass} mt-1.5`} required {...props} /></label>; }

function ServiceEditor({ onSubmit, loading }: { onSubmit: (event: React.FormEvent<HTMLFormElement>) => void; loading: boolean }) {
  return <form className="surface-card h-fit p-6" onSubmit={onSubmit}><h3 className="text-xl font-extrabold">Add service</h3><div className="mt-5 grid gap-4 sm:grid-cols-2"><AdminField label="Name" name="name" /><label className="text-sm font-bold">Category<select name="category" className={`${inputClass} mt-1.5`}><option value="diagnostics">Diagnostics</option><option value="battery">Battery</option><option value="charging">Charging</option><option value="electrical">Electrical</option><option value="drivetrain">Drivetrain</option><option value="climate">Climate control</option><option value="maintenance">Scheduled maintenance</option><option value="software">Software</option><option value="inspection">Inspection</option></select></label><AdminField label="Slug" name="slug" placeholder="battery-diagnostics" /><AdminField label="Duration (min)" name="standardDurationMinutes" type="number" defaultValue={60} /><AdminField label="Price from (PLN)" name="priceMinGross" type="number" defaultValue={100} /><AdminField label="Price to (PLN)" name="priceMaxGross" type="number" defaultValue={300} /><AdminField label="Additional diagnostics (min)" name="additionalDiagnosticMinutes" type="number" defaultValue={0} /><label className="sm:col-span-2 text-sm font-bold">Description<textarea name="description" className={`${inputClass} mt-1.5 min-h-24`} required /></label><label className="sm:col-span-2 flex items-center gap-3 text-sm font-bold"><input type="checkbox" name="requiresInitialDiagnosis" className="size-4 accent-forest" />Requires initial diagnostics</label></div><Button className="mt-5" type="submit" disabled={loading}><Plus className="mr-2" size={17} />Add service</Button></form>;
}
