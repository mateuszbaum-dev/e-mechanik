import { NextResponse } from "next/server";
import { isAdminSessionValid } from "@/lib/admin-auth";
import { jsonError, sameOrigin } from "@/lib/api";
import { addAvailabilitySlot, deleteAvailabilitySlot } from "@/lib/repository";
import { adminSlotSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!(await isAdminSessionValid())) return NextResponse.json({ error: "Wymagane logowanie." }, { status: 401 });
  if (!sameOrigin(request)) return NextResponse.json({ error: "Nieprawidłowe źródło żądania." }, { status: 403 });
  try {
    const input = adminSlotSchema.parse(await request.json());
    const result = await addAvailabilitySlot(input);
    return NextResponse.json({ success: true, slot: result });
  } catch (error) {
    return jsonError(error, "Nie udało się dodać terminu.");
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminSessionValid())) return NextResponse.json({ error: "Wymagane logowanie." }, { status: 401 });
  if (!sameOrigin(request)) return NextResponse.json({ error: "Nieprawidłowe źródło żądania." }, { status: 403 });
  try {
    const slotId = new URL(request.url).searchParams.get("slotId");
    if (!slotId) return NextResponse.json({ error: "Brak identyfikatora terminu." }, { status: 400 });
    await deleteAvailabilitySlot(slotId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error, "Nie udało się usunąć terminu.");
  }
}
