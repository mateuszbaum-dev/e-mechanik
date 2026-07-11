import { NextResponse } from "next/server";
import { bookingSchema } from "@/lib/validation";
import { createBooking } from "@/lib/repository";
import { checkRateLimit, getRequestIp } from "@/lib/rate-limit";
import { jsonError } from "@/lib/api";
import { getMechanicById } from "@/lib/repository";
import { sendBookingConfirmation } from "@/lib/email";

export async function POST(request: Request) {
  const rate = checkRateLimit(`booking:${getRequestIp(request)}`, 5, 10 * 60_000);
  if (!rate.ok) {
    return NextResponse.json({ error: "Zbyt wiele prób. Spróbuj ponownie za kilka minut." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
  }
  try {
    const input = bookingSchema.parse(await request.json());
    const result = await createBooking(input);
    const mechanic = await getMechanicById(input.mechanicId);
    let emailNotification: "sent" | "skipped" | "failed" = "skipped";
    try {
      const email = await sendBookingConfirmation({
        to: input.customerEmail,
        customerName: input.customerName,
        mechanicName: mechanic?.name ?? "wybrany serwis",
        bookingNumber: result.bookingNumber,
        scheduledStart: result.scheduledStart,
      });
      emailNotification = email.status;
    } catch (emailError) {
      console.error("Nie udało się wysłać potwierdzenia rezerwacji:", emailError);
      emailNotification = "failed";
    }
    return NextResponse.json({ success: true, booking: result, emailNotification }, { status: 201 });
  } catch (error) {
    return jsonError(error, "Nie udało się utworzyć rezerwacji.");
  }
}
