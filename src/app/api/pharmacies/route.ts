import { NextResponse } from "next/server";
import {
  getBasePharmacies,
  mergePharmacies,
  readDutyConfig,
  resolveActiveDuty,
} from "@/lib/pharmacy-store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const dutyOnly =
    searchParams.get("duty") === "true" ||
    searchParams.get("onDuty") === "true";
  const dateParam = searchParams.get("date") ?? undefined;
  const query = searchParams.get("q")?.trim().toLowerCase() ?? "";

  const basePharmacies = getBasePharmacies();
  const duty = await readDutyConfig();
  const allPharmacies = mergePharmacies(basePharmacies, duty.customPharmacies);
  const active = resolveActiveDuty(duty, dateParam);
  const activeSet = new Set(active.ids);

  let pharmacies = allPharmacies.map((p) => ({
    id: p.id,
    nameAr: p.nameAr,
    nameFr: p.nameFr,
    district: p.district,
    address: p.address,
    phone: p.phone ?? "",
    normalHours: p.normalHours,
    lat: p.lat,
    lng: p.lng,
    isOnDuty: activeSet.has(p.id),
  }));

  if (dutyOnly) {
    pharmacies = pharmacies.filter((p) => p.isOnDuty);
  }

  if (query) {
    pharmacies = pharmacies.filter(
      (p) =>
        p.nameAr.toLowerCase().includes(query) ||
        p.nameFr.toLowerCase().includes(query) ||
        (p.district && p.district.toLowerCase().includes(query)) ||
        p.address.toLowerCase().includes(query)
    );
  }

  return NextResponse.json({
    updatedAt: active.date,
    source: active.source,
    count: pharmacies.length,
    pharmacies,
  });
}