"use client";

import { useState } from "react";
import { Loader2, LockKeyhole } from "lucide-react";
import { Button, Field, inputClass } from "@/components/ui";

export function AdminLoginForm({ configured, showDemoHint }: { configured: boolean; showDemoHint: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.get("email"), password: form.get("password") }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Nie udało się zalogować.");
      window.location.reload();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Nie udało się zalogować."); setLoading(false); }
  }

  return <div className="mx-auto max-w-md"><div className="surface-card p-6 sm:p-8"><div className="grid size-12 place-items-center rounded-2xl bg-mint text-forest"><LockKeyhole /></div><h1 className="mt-5 text-3xl font-extrabold tracking-[-.035em]">Panel administracyjny</h1><p className="mt-2 text-sm leading-6 text-muted">Zaloguj się, aby zarządzać serwisami, usługami, terminami i rezerwacjami.</p>{!configured && !showDemoHint ? <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-bold text-amber-900">Panel nie został skonfigurowany. Ustaw ADMIN_EMAIL, ADMIN_PASSWORD i ADMIN_SESSION_SECRET w środowisku produkcyjnym.</p> : <form className="mt-6 space-y-5" onSubmit={submit}><Field label="Adres e-mail" htmlFor="admin-email"><input id="admin-email" name="email" className={inputClass} type="email" autoComplete="username" defaultValue={showDemoHint ? "admin@e-mechanik.local" : ""} required /></Field><Field label="Hasło" htmlFor="admin-password"><input id="admin-password" name="password" className={inputClass} type="password" autoComplete="current-password" required /></Field>{showDemoHint ? <p className="rounded-xl bg-cloud p-3 text-xs leading-5 text-muted">Tryb lokalny: <strong>admin@e-mechanik.local</strong> / <strong>Emechanik!2026</strong>. Dane te nie działają w produkcji.</p> : null}{error ? <p className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-800" role="alert">{error}</p> : null}<Button className="w-full" type="submit" disabled={loading}>{loading ? <><Loader2 className="mr-2 animate-spin" size={18} />Logowanie…</> : "Zaloguj się"}</Button></form>}</div></div>;
}
