import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin-dashboard";
import { AdminLoginForm } from "@/components/admin-login-form";
import { isAdminConfigured, isAdminSessionValid } from "@/lib/admin-auth";
import { listBookings, listMechanics } from "@/lib/repository";

export const metadata: Metadata = { title: "Panel administracyjny", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminSessionValid();
  if (!authenticated) return <div className="container-shell py-16"><AdminLoginForm configured={isAdminConfigured()} showDemoHint={process.env.NODE_ENV !== "production"} /></div>;
  const [mechanics, bookings] = await Promise.all([listMechanics({ includeInactive: true }), listBookings()]);
  return <div className="container-shell py-10"><AdminDashboard initialMechanics={mechanics} initialBookings={bookings} /></div>;
}
