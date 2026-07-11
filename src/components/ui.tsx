import Link from "next/link";
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
};

export function Button({ className, variant = "primary", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-xl px-5 py-2.5 text-sm font-bold transition focus:outline-none focus:ring-4 focus:ring-lime/40 disabled:cursor-not-allowed disabled:opacity-55",
        variant === "primary" && "bg-forest text-white hover:bg-ink",
        variant === "secondary" && "border border-forest/15 bg-white text-forest hover:border-forest/30 hover:bg-mint/40",
        variant === "ghost" && "text-forest hover:bg-mint/60",
        variant === "danger" && "bg-red-700 text-white hover:bg-red-800",
        className,
      )}
      {...props}
    />
  );
}

export function ButtonLink({
  href,
  children,
  className,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "ghost";
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-xl px-5 py-2.5 text-sm font-bold transition focus:outline-none focus:ring-4 focus:ring-lime/40",
        variant === "primary" && "bg-forest text-white hover:bg-ink",
        variant === "secondary" && "border border-forest/15 bg-white text-forest hover:border-forest/30 hover:bg-mint/40",
        variant === "ghost" && "text-forest hover:bg-mint/60",
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function Badge({ children, className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("inline-flex items-center rounded-full bg-mint px-3 py-1 text-xs font-bold text-forest", className)}
      {...props}
    >
      {children}
    </span>
  );
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="block text-sm font-bold text-ink" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint && !error ? <p className="text-xs text-muted">{hint}</p> : null}
      {error ? <p className="text-sm font-semibold text-red-700" role="alert">{error}</p> : null}
    </div>
  );
}

export const inputClass =
  "min-h-12 w-full rounded-xl border border-forest/20 bg-white px-4 py-3 text-base text-ink shadow-sm outline-none placeholder:text-muted/70 focus:border-forest focus:ring-4 focus:ring-lime/25 disabled:bg-slate-100";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      {eyebrow ? <p className="mb-3 text-xs font-extrabold uppercase tracking-[.18em] text-forest/70">{eyebrow}</p> : null}
      <h2 className="text-balance text-3xl font-extrabold tracking-[-.035em] text-ink sm:text-4xl">{title}</h2>
      {description ? <p className="mt-4 text-pretty text-base leading-7 text-muted sm:text-lg">{description}</p> : null}
    </div>
  );
}
