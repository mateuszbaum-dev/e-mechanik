import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation";
import { createContactMessage } from "@/lib/repository";
import { checkRateLimit, getRequestIp } from "@/lib/rate-limit";
import { jsonError } from "@/lib/api";

export async function POST(request: Request) {
  const rate = checkRateLimit(`contact:${getRequestIp(request)}`, 5, 15 * 60_000);
  if (!rate.ok) return NextResponse.json({ error: "Zbyt wiele wiadomości. Spróbuj później." }, { status: 429 });
  try {
    const input = contactSchema.parse(await request.json());
    const result = await createContactMessage(input);
    return NextResponse.json({ success: true, message: result }, { status: 201 });
  } catch (error) {
    return jsonError(error, "Nie udało się wysłać wiadomości.");
  }
}
