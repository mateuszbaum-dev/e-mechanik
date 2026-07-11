import { NextResponse } from "next/server";
import { isAdminSessionValid } from "@/lib/admin-auth";
import { jsonError, sameOrigin } from "@/lib/api";
import { listBookings, updateBookingStatus } from "@/lib/repository";
import { bookingStatusSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminSessionValid())) return NextResponse.json({ error: "Wymagane logowanie." }, { status: 401 });
  try {
    return NextResponse.json({ bookings: await listBookings() });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminSessionValid())) return NextResponse.json({ error: "Wymagane logowanie." }, { status: 401 });
  if (!sameOrigin(request)) return NextResponse.json({ error: "Nieprawidłowe źródło żądania." }, { status: 403 });
  try {
    const input = bookingStatusSchema.parse(await request.json());
    await updateBookingStatus(input.bookingId, input.status);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error, "Nie udało się zmienić statusu.");
  }
}
