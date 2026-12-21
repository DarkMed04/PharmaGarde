import { readFile } from "node:fs/promises";
import path from "node:path";
import basePharmaciesJson from "@/data/pharmacies.json";
import defaultDutyJson from "@/data/duty.json";

export const MAX_DUTY_PHARMACIES = 4;
const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export interface BasePharmacy {
  id: string;
  nameAr: string;
  nameFr: string;
  district: string | null;
  address: string;
  phone: string | null;
  normalHours: string | null;
  lat: number;
  lng: number;
}

export interface DutyConfig {
  updatedAt: string;
  nightShiftIds: string[];
  schedule: Record<string, string[]>;
  customPharmacies: BasePharmacy[];
}

export function getMoroccoDateKey(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Casablanca",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function sanitizeIdList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const valid = raw.filter(
    (id): id is string => typeof id === "string" && id.trim().length > 0
  );
  return [...new Set(valid.map((id) => id.trim()))].slice(0, MAX_DUTY_PHARMACIES);
}

export function sanitizeSchedule(raw: unknown): Record<string, string[]> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: Record<string, string[]> = {};
  const entries = Object.entries(raw as Record<string, unknown>).sort(([a], [b]) =>
    a.localeCompare(b)
  );

  for (const [dateKey, idsRaw] of entries) {
    if (!DATE_KEY_REGEX.test(dateKey)) continue;
    const ids = sanitizeIdList(idsRaw);
    if (ids.length > 0) {
      result[dateKey] = ids;
    }
  }
  return result;
}

function normalizeDutyConfig(raw: Partial<DutyConfig>): DutyConfig {
  const fallbackDate = getMoroccoDateKey();
  return {
    updatedAt:
      typeof raw.updatedAt === "string" && DATE_KEY_REGEX.test(raw.updatedAt)
        ? raw.updatedAt
        : fallbackDate,
    nightShiftIds: sanitizeIdList(raw.nightShiftIds),
    schedule: sanitizeSchedule(raw.schedule),
    customPharmacies: Array.isArray(raw.customPharmacies)
      ? raw.customPharmacies
      : [],
  };
}

export function getBasePharmacies(): BasePharmacy[] {
  return basePharmaciesJson as BasePharmacy[];
}

export async function readDutyConfig(): Promise<DutyConfig> {
  if (process.env.NODE_ENV === "development") {
    try {
      const filePath = path.join(process.cwd(), "src", "data", "duty.json");
      const raw = await readFile(filePath, "utf-8");
      const parsed = JSON.parse(raw) as Partial<DutyConfig>;
      return normalizeDutyConfig(parsed);
    } catch {
      // Fallback to bundled import
    }
  }

  return normalizeDutyConfig(defaultDutyJson as unknown as Partial<DutyConfig>);
}

export function resolveActiveDuty(
  duty: DutyConfig,
  dateKey?: string
): { date: string; ids: string[]; source: "schedule" | "fallback" } {
  const targetDate =
    dateKey && DATE_KEY_REGEX.test(dateKey) ? dateKey : getMoroccoDateKey();
  const scheduled = duty.schedule[targetDate];

  if (Array.isArray(scheduled) && scheduled.length > 0) {
    return {
      date: targetDate,
      ids: scheduled.slice(0, MAX_DUTY_PHARMACIES),
      source: "schedule",
    };
  }

  return {
    date: duty.updatedAt || targetDate,
    ids: duty.nightShiftIds.slice(0, MAX_DUTY_PHARMACIES),
    source: "fallback",
  };
}

export function mergePharmacies(
  base: BasePharmacy[],
  custom: BasePharmacy[]
): BasePharmacy[] {
  const seen = new Set(base.map((p) => p.id));
  const extra = custom.filter((p) => p.id && !seen.has(p.id));
  return [...extra, ...base];
}