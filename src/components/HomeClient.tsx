"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Crosshair,
  Map as MapIcon,
  Search,
  Moon,
  Building2,
  Sun,
  X,
} from "lucide-react";
import Link from "next/link";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { StackedCardsList } from "./StackedCardsList";
import { type PharmacyItem } from "./PharmacyCard";
import { calculateDistanceKm } from "@/lib/geo";

interface HomeClientProps {
  initialPharmacies: PharmacyItem[];
  locale: string;
  texts: {
    brandName: string;
    cityLabel: string;
    nightShift: string;
    allPharmacies: string;
    updatedAt: string;
    mapView: string;
    findNearest: string;
    locating: string;
    searchPlaceholder: string;
    disclaimer: string;
    card: {
      openNow: string;
      regularHours: string;
      call: string;
      directions: string;
      km: string;
    };
  };
}

interface Coordinates {
  lat: number;
  lng: number;
}

const LOCATION_MESSAGES: Record<
  string,
  {
    unavailable: string;
    noCoords: string;
    denied: string;
    clearSearch: string;
    dismiss: string;
  }
> = {
  ar: {
    unavailable: "تحديد الموقع غير مدعوم في هذا المتصفح.",
    noCoords: "إحداثيات الصيدليات غير مضافة بعد، يمكنك البحث بالحي أو فتح الاتجاهات.",
    denied: "تعذر تحديد موقعك، تأكد من تفعيل صلاحية الموقع.",
    clearSearch: "مسح البحث",
    dismiss: "إغلاق التنبيه",
  },
  fr: {
    unavailable: "La géolocalisation n'est pas prise en charge par ce navigateur.",
    noCoords: "Les coordonnées des pharmacies ne sont pas encore ajoutées. Utilisez la recherche ou l'itinéraire.",
    denied: "Impossible d'obtenir votre position. Vérifiez l'autorisation de localisation.",
    clearSearch: "Effacer la recherche",
    dismiss: "Fermer",
  },
  en: {
    unavailable: "Geolocation is not supported by this browser.",
    noCoords: "Pharmacy coordinates are not added yet. Use search or open directions.",
    denied: "Unable to get your location. Please check location permissions.",
    clearSearch: "Clear search",
    dismiss: "Dismiss",
  },
};

function hasValidCoords(pharmacy: PharmacyItem): boolean {
  return (
    Number.isFinite(pharmacy.lat) &&
    Number.isFinite(pharmacy.lng) &&
    (pharmacy.lat !== 0 || pharmacy.lng !== 0)
  );
}

export function HomeClient({
  initialPharmacies,
  locale,
  texts,
}: HomeClientProps) {
  const [activeTab, setActiveTab] = useState<"NIGHT" | "ALL">("NIGHT");
  const [searchQuery, setSearchQuery] = useState("");
  const [userCoords, setUserCoords] = useState<Coordinates | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const themeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const uiMessages = LOCATION_MESSAGES[locale] ?? LOCATION_MESSAGES.en;

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pharmagard-theme");
      if (saved === "light" || saved === "dark") {
        setTheme(saved);
        document.documentElement.setAttribute("data-theme", saved);
      } else {
        document.documentElement.setAttribute("data-theme", "dark");
      }
    } catch {
      document.documentElement.setAttribute("data-theme", "dark");
    }

    return () => {
      if (themeTimerRef.current) clearTimeout(themeTimerRef.current);
      document.documentElement.classList.remove("theme-animating");
    };
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;

    root.classList.add("theme-animating");
    root.setAttribute("data-theme", next);
    setTheme(next);
    try {
      localStorage.setItem("pharmagard-theme", next);
    } catch {
      // Ignore storage errors in restricted contexts
    }

    if (themeTimerRef.current) clearTimeout(themeTimerRef.current);
    themeTimerRef.current = setTimeout(() => {
      root.classList.remove("theme-animating");
    }, 1200);
  }

  const hasAnyCoords = useMemo(
    () => initialPharmacies.some(hasValidCoords),
    [initialPharmacies]
  );

  const pharmacies = useMemo(() => {
    if (!userCoords) return initialPharmacies;

    return [...initialPharmacies]
      .map((p) => ({
        ...p,
        distanceKm: hasValidCoords(p)
          ? calculateDistanceKm(userCoords.lat, userCoords.lng, p.lat, p.lng)
          : undefined,
      }))
      .sort((a, b) => {
        const da = a.distanceKm ?? Number.POSITIVE_INFINITY;
        const db = b.distanceKm ?? Number.POSITIVE_INFINITY;
        return da - db;
      });
  }, [initialPharmacies, userCoords]);

  const filteredPharmacies = useMemo(() => {
    const byTab =
      activeTab === "NIGHT"
        ? pharmacies.filter((p) => p.isOnDuty)
        : pharmacies;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return byTab;

    return byTab.filter(
      (p) =>
        p.nameAr.toLowerCase().includes(q) ||
        p.nameFr.toLowerCase().includes(q) ||
        (p.district && p.district.toLowerCase().includes(q)) ||
        p.address.toLowerCase().includes(q)
    );
  }, [pharmacies, activeTab, searchQuery]);

  function handleFindNearest() {
    setLocationNotice(null);

    if (!hasAnyCoords) {
      setLocationNotice(uiMessages.noCoords);
      return;
    }

    if (!navigator.geolocation) {
      setLocationNotice(uiMessages.unavailable);
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setIsLocating(false);
      },
      () => {
        setLocationNotice(uiMessages.denied);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  return (
    <div className="space-y-6 pb-28">
      <header
        dir="ltr"
        className="glass-pill flex items-center justify-between gap-3 rounded-full px-4 py-2.5"
      >
        <div className="flex items-center gap-2.5">
          <svg
            viewBox="0 0 64 64"
            className="h-9 w-9 shrink-0"
            aria-hidden="true"
          >
            <rect width="64" height="64" rx="18" fill="#063b35" />
            <path
              d="M27 16h10v11h11v10H37v11H27V37H16V27h11V16z"
              fill="#cfc7b8"
            />
            <circle cx="44" cy="20" r="4" fill="#b89670" />
          </svg>
          <div>
            <h1
              className="text-sm font-bold tracking-tight sm:text-base"
              style={{ color: "var(--text-main)" }}
            >
              {texts.brandName}
            </h1>
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              {texts.cityLabel} · {texts.updatedAt}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="glass-subtle relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full"
          >
            <Sun
              className={`theme-icon absolute h-4 w-4 ${
                theme === "dark"
                  ? "rotate-0 scale-100 opacity-100"
                  : "rotate-90 scale-50 opacity-0"
              }`}
              strokeWidth={1.75}
            />
            <Moon
              className={`theme-icon absolute h-4 w-4 ${
                theme === "light"
                  ? "rotate-0 scale-100 opacity-100"
                  : "-rotate-90 scale-50 opacity-0"
              }`}
              strokeWidth={1.75}
            />
          </button>

          <LanguageSwitcher currentLocale={locale} />
        </div>
      </header>

      <div className="space-y-3">
        <div className="glass-pill flex items-center gap-2.5 rounded-full px-4 py-3">
          <Search
            className="h-4 w-4 shrink-0 opacity-65"
            style={{ color: "var(--text-main)" }}
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={texts.searchPlaceholder}
            aria-label={texts.searchPlaceholder}
            className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--text-muted)]"
            style={{ color: "var(--text-main)" }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label={uiMessages.clearSearch}
              className="shrink-0 opacity-65 transition hover:opacity-100"
              style={{ color: "var(--text-main)" }}
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleFindNearest}
            disabled={isLocating}
            className="btn-primary flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold disabled:opacity-60"
          >
            <Crosshair className="h-4 w-4" strokeWidth={1.75} />
            <span>{isLocating ? texts.locating : texts.findNearest}</span>
          </button>

          <Link
            href={`/${locale}/map`}
            className="glass-subtle flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium"
          >
            <MapIcon className="h-4 w-4" strokeWidth={1.75} />
            <span>{texts.mapView}</span>
          </Link>
        </div>

        {locationNotice && (
          <div
            role="status"
            aria-live="polite"
            className="glass-pill flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-xs"
            style={{ color: "var(--text-main)" }}
          >
            <span>{locationNotice}</span>
            <button
              type="button"
              onClick={() => setLocationNotice(null)}
              aria-label={uiMessages.dismiss}
              className="shrink-0 opacity-65 transition hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        )}
      </div>

      <StackedCardsList
        pharmacies={filteredPharmacies}
        locale={locale}
        labels={texts.card}
      />

      <footer
        className="border-t pt-5 text-center text-xs"
        style={{
          borderColor: "var(--border-glass)",
          color: "var(--text-muted)",
        }}
      >
        {texts.disclaimer}
      </footer>

      <nav
        dir="ltr"
        aria-label="Primary view switch"
        className="glass-dock fixed inset-x-4 bottom-5 z-50 mx-auto flex max-w-sm items-center justify-between gap-2 rounded-full p-1.5"
      >
        <button
          type="button"
          aria-pressed={activeTab === "NIGHT"}
          onClick={() => setActiveTab("NIGHT")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition ${
            activeTab === "NIGHT"
              ? "btn-primary"
              : "opacity-75 hover:opacity-100"
          }`}
          style={
            activeTab === "NIGHT" ? undefined : { color: "var(--text-main)" }
          }
        >
          <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>{texts.nightShift}</span>
        </button>

        <button
          type="button"
          aria-pressed={activeTab === "ALL"}
          onClick={() => setActiveTab("ALL")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition ${
            activeTab === "ALL"
              ? "btn-primary"
              : "opacity-75 hover:opacity-100"
          }`}
          style={
            activeTab === "ALL" ? undefined : { color: "var(--text-main)" }
          }
        >
          <Building2 className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>{texts.allPharmacies}</span>
        </button>
      </nav>
    </div>
  );
}