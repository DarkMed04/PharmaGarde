"use client";

import { Phone, Navigation, MapPin, Clock } from "lucide-react";

export interface PharmacyItem {
  id: string;
  nameAr: string;
  nameFr: string;
  district?: string | null;
  address: string;
  phone: string;
  normalHours?: string | null;
  lat: number;
  lng: number;
  isOnDuty: boolean;
  distanceKm?: number;
}

interface PharmacyCardProps {
  pharmacy: PharmacyItem;
  locale: string;
  labels: {
    openNow: string;
    regularHours: string;
    call: string;
    directions: string;
    km: string;
  };
}

export function PharmacyCard({
  pharmacy,
  locale,
  labels,
}: PharmacyCardProps) {
  const displayName = locale === "ar" ? pharmacy.nameAr : pharmacy.nameFr;
  const separator = locale === "ar" ? "، " : ", ";
  const hasPhone = pharmacy.phone.trim().length > 0;

  const mapsUrl =
    pharmacy.lat && pharmacy.lng
      ? `https://www.google.com/maps/dir/?api=1&destination=${pharmacy.lat},${pharmacy.lng}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${pharmacy.nameFr} ${pharmacy.address}`
        )}`;

  return (
    <article className="glass-frosted relative overflow-hidden rounded-[28px] p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1"
            style={{
              backgroundColor: "var(--surface-subtle)",
              borderColor: "var(--border-glass)",
            }}
          >
            {pharmacy.isOnDuty ? (
              <>
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span
                  className="text-[11px] font-medium"
                  style={{ color: "var(--text-main)" }}
                >
                  {labels.openNow}
                </span>
              </>
            ) : (
              <>
                <Clock className="h-3 w-3 opacity-70" strokeWidth={1.75} />
                <span
                  className="text-[11px] font-medium"
                  style={{ color: "var(--text-muted)" }}
                >
                  {labels.regularHours}
                </span>
              </>
            )}
          </div>

          <h2
            className="text-lg font-semibold tracking-tight sm:text-xl"
            style={{ color: "var(--text-main)" }}
          >
            {displayName}
          </h2>

          <p
            className="flex items-start gap-2 text-sm"
            style={{ color: "var(--text-muted)" }}
          >
            <MapPin
              className="mt-0.5 h-4 w-4 shrink-0 opacity-70"
              strokeWidth={1.5}
            />
            <span>
              {pharmacy.district ? `${pharmacy.district}${separator}` : ""}
              {pharmacy.address}
            </span>
          </p>

          {pharmacy.normalHours && (
            <p
              className="flex items-start gap-2 text-xs"
              style={{ color: "var(--text-muted)" }}
            >
              <Clock
                className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-65"
                strokeWidth={1.5}
              />
              <span>{pharmacy.normalHours}</span>
            </p>
          )}
        </div>

        {typeof pharmacy.distanceKm === "number" && (
          <div
            className="shrink-0 rounded-2xl border px-3.5 py-2 text-center"
            style={{
              backgroundColor: "var(--surface-subtle)",
              borderColor: "var(--border-glass)",
            }}
          >
            <span
              className="tabular-nums text-base font-semibold"
              style={{ color: "var(--text-main)" }}
            >
              {pharmacy.distanceKm.toFixed(1)}
            </span>
            <span
              className="ms-1 text-xs"
              style={{ color: "var(--text-muted)" }}
            >
              {labels.km}
            </span>
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {hasPhone ? (
          <a
            href={`tel:${pharmacy.phone}`}
            className="btn-primary flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold"
          >
            <Phone className="h-4 w-4" strokeWidth={1.75} />
            <span className="tabular-nums">{labels.call}</span>
          </a>
        ) : (
          <span
            aria-disabled="true"
            className="glass-subtle flex cursor-not-allowed items-center justify-center gap-2 rounded-full px-4 py-3 text-sm opacity-50"
          >
            <Phone className="h-4 w-4" strokeWidth={1.75} />
            <span>{labels.call}</span>
          </span>
        )}

        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="glass-subtle flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-medium"
        >
          <Navigation className="h-4 w-4" strokeWidth={1.75} />
          <span>{labels.directions}</span>
        </a>
      </div>
    </article>
  );
}