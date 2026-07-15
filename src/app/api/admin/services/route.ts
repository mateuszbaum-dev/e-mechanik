import { NextResponse } from "next/server";
import { isAdminSessionValid } from "@/lib/admin-auth";
import { jsonError, sameOrigin } from "@/lib/api";
import { deleteMechanicService, upsertMechanicService } from "@/lib/repository";
import { adminServiceSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!(await isAdminSessionValid())) return NextResponse.json({ error: "Sign-in required." }, { status: 401 });
  if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const input = adminServiceSchema.parse(await request.json());
    const result = await upsertMechanicService(input);
    return NextResponse.json({ success: true, service: result });
  } catch (error) {
    return jsonError(error, "The service could not be saved.");
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminSessionValid())) return NextResponse.json({ error: "Sign-in required." }, { status: 401 });
  if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const url = new URL(request.url);
    const mechanicId = url.searchParams.get("mechanicId");
    const serviceId = url.searchParams.get("serviceId");
    if (!mechanicId || !serviceId) return NextResponse.json({ error: "Missing service center or service identifier." }, { status: 400 });
    await deleteMechanicService(mechanicId, serviceId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error, "The service could not be deleted.");
  }
}
