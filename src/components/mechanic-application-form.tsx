"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button, Field, inputClass } from "@/components/ui";

type Errors = Record<string, string[] | undefined>;

export function MechanicApplicationForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true); setError(""); setErrors({});
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = {
      serviceName: form.get("serviceName"), contactName: form.get("contactName"), email: form.get("email"), phone: form.get("phone"), city: form.get("city"),
      specializations: form.get("specializations"), yearsExperience: form.get("yearsExperience"), message: form.get("message"),
      privacyAccepted: form.get("privacyAccepted") === "on", website: form.get("website"),
    };
    try {
      const response = await fetch("/api/mechanic-applications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) { setErrors(data.fieldErrors ?? {}); throw new Error(data.error || "We could not submit your application."); }
      setSuccess(true);
      formElement.reset();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "We could not submit your application."); }
    finally { setLoading(false); }
  }

  if (success) return <div className="surface-card p-8 text-center" role="status"><CheckCircle2 className="mx-auto text-forest" size={46} /><h2 className="mt-4 text-2xl font-extrabold">Thank you for your application</h2><p className="mx-auto mt-2 max-w-md leading-7 text-muted">Your service center details have been saved. The platform operator will contact you after verification.</p><Button className="mt-6" variant="secondary" onClick={() => setSuccess(false)}>Submit another application</Button></div>;

  return (
    <form className="surface-card p-5 sm:p-8" onSubmit={submit} noValidate>
      <h2 className="text-2xl font-extrabold">Submit your service center</h2><p className="mt-2 text-sm leading-6 text-muted">Fields marked with an asterisk are required. Applications are not published automatically.</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field label="Service center name *" htmlFor="application-serviceName" error={errors.serviceName?.[0]}><input id="application-serviceName" name="serviceName" className={inputClass} required /></Field>
        <Field label="Contact person *" htmlFor="application-contactName" error={errors.contactName?.[0]}><input id="application-contactName" name="contactName" className={inputClass} autoComplete="name" required /></Field>
        <Field label="Email address *" htmlFor="application-email" error={errors.email?.[0]}><input id="application-email" name="email" className={inputClass} type="email" autoComplete="email" required /></Field>
        <Field label="Phone number *" htmlFor="application-phone" error={errors.phone?.[0]}><input id="application-phone" name="phone" className={inputClass} type="tel" autoComplete="tel" required /></Field>
        <Field label="City *" htmlFor="application-city" error={errors.city?.[0]}><input id="application-city" name="city" className={inputClass} autoComplete="address-level2" required /></Field>
        <Field label="Years of experience *" htmlFor="application-years" error={errors.yearsExperience?.[0]}><input id="application-years" name="yearsExperience" className={inputClass} type="number" min="0" max="80" required /></Field>
        <Field className="sm:col-span-2" label="Areas of expertise *" htmlFor="application-specializations" error={errors.specializations?.[0]} hint="Separate entries with commas, e.g. traction batteries, diagnostics, charging systems."><input id="application-specializations" name="specializations" className={inputClass} required /></Field>
        <Field className="sm:col-span-2" label="Message *" htmlFor="application-message" error={errors.message?.[0]}><textarea id="application-message" name="message" className={`${inputClass} min-h-32 resize-y`} placeholder="Tell us briefly about your team, brands and services…" required /></Field>
      </div>
      <label className="mt-5 flex items-start gap-3 text-sm leading-6"><input className="mt-1 size-4 accent-forest" type="checkbox" name="privacyAccepted" required /><span>I consent to the processing of my data for handling this application and have read the <Link className="font-bold text-forest underline" href="/privacy-policy" target="_blank">privacy policy</Link>. *</span></label>
      {errors.privacyAccepted?.[0] ? <p className="mt-1 text-sm font-semibold text-red-700">{errors.privacyAccepted[0]}</p> : null}
      <div className="absolute left-[-9999px]" aria-hidden="true"><label htmlFor="application-website">Website</label><input id="application-website" name="website" tabIndex={-1} autoComplete="off" /></div>
      {error ? <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-bold text-red-800" role="alert">{error}</p> : null}
      <Button className="mt-6" type="submit" disabled={loading}>{loading ? <><Loader2 className="mr-2 animate-spin" size={18} />Submitting…</> : <><Send className="mr-2" size={18} />Submit application</>}</Button>
    </form>
  );
}
