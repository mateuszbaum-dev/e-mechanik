import { NextResponse } from "next/server";
import { mechanicApplicationSchema } from "@/lib/validation";
import { createMechanicApplication } from "@/lib/repository";
import { checkRateLimit, getRequestIp } from "@/lib/rate-limit";
import { jsonError } from "@/lib/api";

export async function POST(request: Request) {
  const rate = checkRateLimit(`application:${getRequestIp(request)}`, 4, 15 * 60_000);
  if (!rate.ok) return NextResponse.json({ error: "Zbyt wiele zgłoszeń. Spróbuj później." }, { status: 429 });
  try {
    const input = mechanicApplicationSchema.parse(await request.json());
    const result = await createMechanicApplication(input);
    return NextResponse.json({ success: true, application: result }, { status: 201 });
  } catch (error) {
    return jsonError(error, "Nie udało się wysłać zgłoszenia.");
  }
}
