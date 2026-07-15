import { NextResponse } from "next/server";
import { listMechanics } from "@/lib/repository";
import { jsonError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ mechanics: await listMechanics() });
  } catch (error) {
    return jsonError(error, "The service center list could not be loaded.");
  }
}
