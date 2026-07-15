"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ButtonLink } from "@/components/ui";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/mechanics", label: "Find a mechanic" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/for-mechanics", label: "For mechanics" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-forest/10 bg-white/95 backdrop-blur-xl">
      <div className="container-shell flex min-h-[76px] items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-3 rounded-xl focus:outline-none focus:ring-4 focus:ring-lime/40" aria-label="E-Mechanik — home page">
          <Image src="/mark.svg" alt="" width={38} height={38} priority />
          <span className="text-xl font-extrabold tracking-[-.04em] text-ink">E-Mechanik</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-xl px-3 py-2 text-sm font-semibold text-muted transition hover:bg-mint/50 hover:text-forest focus:outline-none focus:ring-4 focus:ring-lime/30",
                pathname === item.href && "bg-mint/70 text-forest",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:block">
          <ButtonLink href="/mechanics">Book an appointment</ButtonLink>
        </div>

        <button
          type="button"
          className="grid size-11 place-items-center rounded-xl border border-forest/15 text-forest focus:outline-none focus:ring-4 focus:ring-lime/40 lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>

      {open ? (
        <nav id="mobile-navigation" className="border-t border-forest/10 bg-white px-4 py-4 lg:hidden" aria-label="Mobile navigation">
          <div className="mx-auto flex max-w-screen-xl flex-col gap-1">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 font-bold text-ink hover:bg-mint/50"
              >
                {item.label}
              </Link>
            ))}
            <ButtonLink href="/mechanics" className="mt-2" >Book an appointment</ButtonLink>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
