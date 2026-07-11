import { formatDateTime } from "@/lib/utils";

type BookingEmailInput = {
  to: string;
  customerName: string;
  mechanicName: string;
  bookingNumber: string;
  scheduledStart: string;
};

export async function sendBookingConfirmation(input: BookingEmailInput) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.BOOKING_FROM_EMAIL;
  if (!apiKey || !from) return { status: "skipped" as const };

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: `Potwierdzenie rezerwacji ${input.bookingNumber} — E-Mechanik`,
      text: [
        `Dzień dobry ${input.customerName},`,
        "",
        `Twoja rezerwacja ${input.bookingNumber} została zapisana.`,
        `Serwis: ${input.mechanicName}`,
        `Termin: ${formatDateTime(input.scheduledStart)}`,
        "",
        "Wiadomość wygenerowana przez E-Mechanik.",
      ].join("\n"),
    }),
  });

  if (!response.ok) {
    throw new Error(`Dostawca poczty odrzucił wiadomość (${response.status}).`);
  }
  return { status: "sent" as const };
}
