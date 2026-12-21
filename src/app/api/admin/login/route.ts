import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
  createSessionToken,
  isAdminConfigured,
  verifyAdminPassword,
} from "@/lib/admin-auth";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim() || "unknown";
  }
  return "unknown";
}

export async function POST(req: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "ADMIN_SECRET ma m-configurich f .env / Vercel." },
      { status: 500 }
    );
  }

  const ip = getClientIp(req);
  const now = Date.now();
  const record = failedAttempts.get(ip);

  if (record && now < record.resetAt && record.count >= MAX_ATTEMPTS) {
    return NextResponse.json(
      { error: "Bzaf d l-mo7awalat. Tsena 15 dqiqa w 3awd." },
      { status: 429 }
    );
  }

  let body: { password?: unknown };
  try {
    body = (await req.json()) as { password?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const password = typeof body.password === "string" ? body.password : "";

  if (!verifyAdminPassword(password)) {
    const nextCount = record && now < record.resetAt ? record.count + 1 : 1;
    failedAttempts.set(ip, {
      count: nextCount,
      resetAt: record && now < record.resetAt ? record.resetAt : now + WINDOW_MS,
    });
    await new Promise((resolve) => setTimeout(resolve, 400));
    return NextResponse.json({ error: "Password ghalat." }, { status: 401 });
  }

  failedAttempts.delete(ip);

  const token = createSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE_NAME, token, SESSION_COOKIE_OPTIONS);
  return response;
}