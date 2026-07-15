import { NextResponse } from "next/server";
import { isAdminSessionValid } from "@/lib/admin-auth";
import { jsonError, sameOrigin } from "@/lib/api";
import { addAvailabilitySlot, deleteAvailabilitySlot } from "@/lib/repository";
import { adminSlotSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!(await isAdminSessionValid())) return NextResponse.json({ error: "Sign-in required." }, { status: 401 });
  if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const input = adminSlotSchema.parse(await request.json());
    const result = await addAvailabilitySlot(input);
    return NextResponse.json({ success: true, slot: result });
  } catch (error) {
    return jsonError(error, "The appointment could not be added.");
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminSessionValid())) return NextResponse.json({ error: "Sign-in required." }, { status: 401 });
  if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const slotId = new URL(request.url).searchParams.get("slotId");
    if (!slotId) return NextResponse.json({ error: "Missing appointment identifier." }, { status: 400 });
    await deleteAvailabilitySlot(slotId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error, "The appointment could not be deleted.");
  }
}
