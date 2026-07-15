import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { RepositoryError } from "@/lib/repository";

export function jsonError(error: unknown, fallback = "The operation could not be completed.") {
  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: "Please check the form for errors.", fieldErrors: error.flatten().fieldErrors },
      { status: 422 },
    );
  }
  if (error instanceof RepositoryError) {
    return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
  }
  console.error(error);
  return NextResponse.json({ error: fallback }, { status: 500 });
}

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return process.env.NODE_ENV !== "production";
  try {
    const originUrl = new URL(origin);
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const requestHost = forwardedHost || new URL(request.url).host;
    if (originUrl.host === requestHost) return true;

    if (process.env.NODE_ENV !== "production") {
      const [requestHostname, requestPort = "80"] = requestHost.toLowerCase().split(":");
      const loopbackNames = new Set(["localhost", "127.0.0.1", "[::1]"]);
      return loopbackNames.has(originUrl.hostname.toLowerCase()) && loopbackNames.has(requestHostname) && (originUrl.port || "80") === requestPort;
    }
    return false;
  } catch {
    return false;
  }
}
