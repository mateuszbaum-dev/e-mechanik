"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button, Field, inputClass } from "@/components/ui";

type Errors = Record<string, string[] | undefined>;

export function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setError(""); setErrors({});
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = { name: form.get("name"), email: form.get("email"), subject: form.get("subject"), message: form.get("message"), privacyAccepted: form.get("privacyAccepted") === "on", website: form.get("website") };
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) { setErrors(data.fieldErrors ?? {}); throw new Error(data.error || "Nie udało się wysłać wiadomości."); }
      setSuccess(true); formElement.reset();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Nie udało się wysłać wiadomości."); }
    finally { setLoading(false); }
  }

  if (success) return <div className="surface-card p-8 text-center" role="status"><CheckCircle2 className="mx-auto text-forest" size={46} /><h2 className="mt-4 text-2xl font-extrabold">Wiadomość zapisana</h2><p className="mt-2 leading-7 text-muted">Dziękujemy. Odpowiemy na podany adres e-mail.</p><Button className="mt-6" variant="secondary" onClick={() => setSuccess(false)}>Napisz ponownie</Button></div>;

  return <form className="surface-card p-5 sm:p-8" onSubmit={submit} noValidate><h2 className="text-2xl font-extrabold">Napisz do nas</h2><div className="mt-6 grid gap-5 sm:grid-cols-2"><Field label="Imię *" htmlFor="contact-name" error={errors.name?.[0]}><input id="contact-name" name="name" className={inputClass} autoComplete="name" required /></Field><Field label="Adres e-mail *" htmlFor="contact-email" error={errors.email?.[0]}><input id="contact-email" name="email" className={inputClass} type="email" autoComplete="email" required /></Field><Field className="sm:col-span-2" label="Temat *" htmlFor="contact-subject" error={errors.subject?.[0]}><input id="contact-subject" name="subject" className={inputClass} required /></Field><Field className="sm:col-span-2" label="Wiadomość *" htmlFor="contact-message" error={errors.message?.[0]}><textarea id="contact-message" name="message" className={`${inputClass} min-h-40 resize-y`} required /></Field></div><label className="mt-5 flex items-start gap-3 text-sm leading-6"><input className="mt-1 size-4 accent-forest" type="checkbox" name="privacyAccepted" required /><span>Wyrażam zgodę na przetwarzanie danych w celu obsługi wiadomości i zapoznałem/am się z <Link className="font-bold text-forest underline" href="/polityka-prywatnosci" target="_blank">polityką prywatności</Link>. *</span></label>{errors.privacyAccepted?.[0] ? <p className="mt-1 text-sm font-semibold text-red-700">{errors.privacyAccepted[0]}</p> : null}<div className="absolute left-[-9999px]" aria-hidden="true"><label htmlFor="contact-website">Strona</label><input id="contact-website" name="website" tabIndex={-1} autoComplete="off" /></div>{error ? <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-bold text-red-800" role="alert">{error}</p> : null}<Button className="mt-6" type="submit" disabled={loading}>{loading ? <><Loader2 className="mr-2 animate-spin" size={18} />Wysyłamy…</> : <><Send className="mr-2" size={18} />Wyślij wiadomość</>}</Button></form>;
}
