import { NextResponse } from "next/server";
import { createAdminSession, clearAdminSession, isAdminSessionValid, verifyAdminCredentials } from "@/lib/admin-auth";
import { checkRateLimit, getRequestIp } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";
import { jsonError, sameOrigin } from "@/lib/api";

export async function GET() {
  return NextResponse.json({ authenticated: await isAdminSessionValid() });
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const rate = checkRateLimit(`admin-login:${getRequestIp(request)}`, 6, 15 * 60_000);
  if (!rate.ok) return NextResponse.json({ error: "Too many sign-in attempts. Try again later." }, { status: 429 });
  try {
    const input = loginSchema.parse(await request.json());
    if (!verifyAdminCredentials(input.email, input.password)) return NextResponse.json({ error: "Invalid email address or password." }, { status: 401 });
    await createAdminSession(input.email);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error, "We could not sign you in.");
  }
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  await clearAdminSession();
  return NextResponse.json({ success: true });
}
