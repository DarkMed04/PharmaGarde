import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "pg_admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12; // 12h

function getAdminSecret(): string {
  return process.env.ADMIN_SECRET?.trim() ?? "";
}

export function isAdminConfigured(): boolean {
  return getAdminSecret().length > 0;
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

function signPayload(payload: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(`pharmagard-admin:${payload}`, "utf8")
    .digest("hex");
}

export function verifyAdminPassword(input: string): boolean {
  const secret = getAdminSecret();
  if (!secret || !input) return false;
  return timingSafeEqual(sha256(input), sha256(secret));
}

export function createSessionToken(): string {
  const secret = getAdminSecret();
  if (!secret) {
    throw new Error("ADMIN_SECRET is not configured");
  }
  const expiresAt = String(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);
  const signature = signPayload(expiresAt, secret);
  return `${expiresAt}.${signature}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  const secret = getAdminSecret();
  if (!secret || !token) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [expiresAtStr, signatureHex] = parts;
  if (!/^\d+$/.test(expiresAtStr) || !/^[0-9a-f]+$/i.test(signatureHex)) {
    return false;
  }

  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    return false;
  }

  const expectedHex = signPayload(expiresAtStr, secret);
  const providedBuf = Buffer.from(signatureHex, "hex");
  const expectedBuf = Buffer.from(expectedHex, "hex");

  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }

  return timingSafeEqual(providedBuf, expectedBuf);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function isAdminRequestAuthorized(req: Request): Promise<boolean> {
  const headerSecret = req.headers.get("x-admin-secret");
  if (headerSecret !== null) {
    return verifyAdminPassword(headerSecret);
  }
  return isAdminAuthenticated();
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_MAX_AGE_SECONDS,
};