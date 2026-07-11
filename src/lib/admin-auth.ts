import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "e_mechanik_admin";
const SESSION_AGE_SECONDS = 60 * 60 * 8;

function getSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV !== "production") return "e-mechanik-development-secret-change-me";
  return null;
}

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function isAdminConfigured() {
  return Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && getSecret());
}

export function verifyAdminCredentials(email: string, password: string) {
  const configuredEmail = process.env.ADMIN_EMAIL || (process.env.NODE_ENV !== "production" ? "admin@e-mechanik.local" : "");
  const configuredPassword = process.env.ADMIN_PASSWORD || (process.env.NODE_ENV !== "production" ? "Emechanik!2026" : "");
  return Boolean(configuredEmail && configuredPassword && safeEqual(email.toLowerCase(), configuredEmail.toLowerCase()) && safeEqual(password, configuredPassword));
}

export async function createAdminSession(email: string) {
  const secret = getSecret();
  if (!secret) throw new Error("Panel administracyjny nie został skonfigurowany.");
  const expires = Math.floor(Date.now() / 1000) + SESSION_AGE_SECONDS;
  const payload = Buffer.from(JSON.stringify({ email, expires })).toString("base64url");
  const token = `${payload}.${sign(payload, secret)}`;
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_AGE_SECONDS,
  });
}

export async function clearAdminSession() {
  const store = await cookies();
  store.set(COOKIE_NAME, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
}

export async function isAdminSessionValid() {
  const secret = getSecret();
  if (!secret) return false;
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return false;

  const [payload, signature] = token.split(".");
  if (!payload || !signature || !safeEqual(signature, sign(payload, secret))) return false;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { email: string; expires: number };
    return Boolean(data.email && data.expires > Math.floor(Date.now() / 1000));
  } catch {
    return false;
  }
}
