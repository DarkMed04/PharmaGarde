import { writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAdminRequestAuthorized } from "@/lib/admin-auth";
import {
  type BasePharmacy,
  type DutyConfig,
  getMoroccoDateKey,
  readDutyConfig,
  sanitizeIdList,
  sanitizeSchedule,
} from "@/lib/pharmacy-store";

export async function GET(req: Request) {
  if (!(await isAdminRequestAuthorized(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const duty = await readDutyConfig();
  return NextResponse.json(duty);
}

function sanitizeCustomPharmacy(raw: unknown): BasePharmacy | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;

  const nameFr = typeof item.nameFr === "string" ? item.nameFr.trim() : "";
  const nameAr = typeof item.nameAr === "string" ? item.nameAr.trim() : "";
  const address = typeof item.address === "string" ? item.address.trim() : "";
  const id = typeof item.id === "string" ? item.id.trim() : "";

  if (!id || (!nameFr && !nameAr)) return null;

  return {
    id,
    nameAr: nameAr || nameFr,
    nameFr: nameFr || nameAr,
    district:
      typeof item.district === "string" && item.district.trim()
        ? item.district.trim()
        : null,
    address: address || "Laayoune, Morocco",
    phone:
      typeof item.phone === "string" && item.phone.trim()
        ? item.phone.trim().replace(/\s+/g, "")
        : null,
    normalHours:
      typeof item.normalHours === "string" && item.normalHours.trim()
        ? item.normalHours.trim()
        : null,
    lat: typeof item.lat === "number" ? item.lat : 0,
    lng: typeof item.lng === "number" ? item.lng : 0,
  };
}

export async function POST(req: Request) {
  if (!(await isAdminRequestAuthorized(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      {
        error:
          "Local file save works only on localhost. Use Copy JSON and update src/data/duty.json on GitHub.",
      },
      { status: 403 }
    );
  }

  let body: Partial<DutyConfig>;
  try {
    body = (await req.json()) as Partial<DutyConfig>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const customPharmacies = Array.isArray(body.customPharmacies)
    ? body.customPharmacies
        .map(sanitizeCustomPharmacy)
        .filter((p): p is BasePharmacy => p !== null)
    : [];

  const nextConfig: DutyConfig = {
    updatedAt:
      typeof body.updatedAt === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.updatedAt)
        ? body.updatedAt
        : getMoroccoDateKey(),
    nightShiftIds: sanitizeIdList(body.nightShiftIds),
    schedule: sanitizeSchedule(body.schedule),
    customPharmacies,
  };

  try {
    const filePath = path.join(process.cwd(), "src", "data", "duty.json");
    await writeFile(filePath, `${JSON.stringify(nextConfig, null, 2)}\n`, "utf-8");
    return NextResponse.json({ ok: true, config: nextConfig });
  } catch (error) {
    console.error("Failed to write duty.json:", error);
    return NextResponse.json({ error: "Could not write duty.json" }, { status: 500 });
  }
}