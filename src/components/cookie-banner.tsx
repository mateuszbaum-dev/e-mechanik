"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(document.cookie.includes("e_mechanik_cookie_notice=1") === false);
  }, []);

  if (!visible) return null;

  function accept() {
    document.cookie = "e_mechanik_cookie_notice=1; Max-Age=31536000; Path=/; SameSite=Lax";
    setVisible(false);
  }

  return (
    <aside className="fixed inset-x-4 bottom-4 z-[70] mx-auto max-w-3xl rounded-2xl border border-forest/15 bg-white p-5 shadow-lift" aria-label="Cookie notice">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-6 text-muted">
          We only use cookies required for the website and admin session to work. See the <Link className="font-bold text-forest underline" href="/cookies">cookie notice</Link> for details.
        </p>
        <Button className="shrink-0" onClick={accept}>Got it</Button>
      </div>
    </aside>
  );
}
