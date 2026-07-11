type Bucket = { count: number; resetAt: number };

const globalForRateLimit = globalThis as unknown as { eMechanikRateLimits?: Map<string, Bucket> };
const buckets = globalForRateLimit.eMechanikRateLimits ?? new Map<string, Bucket>();
globalForRateLimit.eMechanikRateLimits = buckets;

export function getRequestIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "local";
}

export function checkRateLimit(key: string, limit = 8, windowMs = 60_000) {
  const now = Date.now();
  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSeconds: 0 };
  }

  if (current.count >= limit) {
    return { ok: false, retryAfterSeconds: Math.ceil((current.resetAt - now) / 1000) };
  }

  current.count += 1;
  return { ok: true, retryAfterSeconds: 0 };
}
