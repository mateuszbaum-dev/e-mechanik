import { NextResponse } from "next/server";
import { isAdminSessionValid } from "@/lib/admin-auth";
import { jsonError, sameOrigin } from "@/lib/api";
import { listMechanics, upsertMechanic } from "@/lib/repository";
import { adminMechanicSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminSessionValid())) return NextResponse.json({ error: "Wymagane logowanie." }, { status: 401 });
  try {
    return NextResponse.json({ mechanics: await listMechanics({ includeInactive: true }) });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  if (!(await isAdminSessionValid())) return NextResponse.json({ error: "Wymagane logowanie." }, { status: 401 });
  if (!sameOrigin(request)) return NextResponse.json({ error: "Nieprawidłowe źródło żądania." }, { status: 403 });
  try {
    const input = adminMechanicSchema.parse(await request.json());
    const result = await upsertMechanic(input);
    return NextResponse.json({ success: true, mechanic: result });
  } catch (error) {
    return jsonError(error, "Nie udało się zapisać serwisu.");
  }
}
