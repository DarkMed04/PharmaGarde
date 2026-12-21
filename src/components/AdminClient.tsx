"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  Download,
  LogOut,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { BasePharmacy, DutyConfig } from "@/lib/pharmacy-store";

interface AdminClientProps {
  locale: string;
  maxDuty: number;
  todayKey: string;
  basePharmacies: BasePharmacy[];
  initialDuty: DutyConfig;
}

function slugifyId(name: string): string {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `custom-${clean || Date.now()}`;
}

export function AdminClient({
  locale,
  maxDuty,
  todayKey,
  basePharmacies,
  initialDuty,
}: AdminClientProps) {
  const router = useRouter();

  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [schedule, setSchedule] = useState<Record<string, string[]>>(
    initialDuty.schedule ?? {}
  );
  const [defaultIds, setDefaultIds] = useState<string[]>(
    initialDuty.nightShiftIds.slice(0, maxDuty)
  );
  const [updatedAt, setUpdatedAt] = useState<string>(initialDuty.updatedAt);
  const [customPharmacies, setCustomPharmacies] = useState<BasePharmacy[]>(
    initialDuty.customPharmacies
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [manualAr, setManualAr] = useState("");
  const [manualFr, setManualFr] = useState("");
  const [manualDistrict, setManualDistrict] = useState("");
  const [manualAddress, setManualAddress] = useState("");
  const [manualPhone, setManualPhone] = useState("");
  const [manualHours, setManualHours] = useState("");

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const selectedIds = schedule[selectedDate] ?? [];

  const allPharmacies = useMemo(() => {
    const seen = new Set(basePharmacies.map((p) => p.id));
    const extras = customPharmacies.filter((p) => !seen.has(p.id));
    return [...extras, ...basePharmacies];
  }, [basePharmacies, customPharmacies]);

  const filteredPharmacies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allPharmacies;

    return allPharmacies.filter(
      (p) =>
        p.nameAr.toLowerCase().includes(q) ||
        p.nameFr.toLowerCase().includes(q) ||
        (p.district && p.district.toLowerCase().includes(q)) ||
        p.address.toLowerCase().includes(q)
    );
  }, [allPharmacies, searchQuery]);

  const scheduledDates = useMemo(
    () =>
      Object.keys(schedule)
        .filter((d) => (schedule[d]?.length ?? 0) > 0)
        .sort(),
    [schedule]
  );

  const dutyConfig: DutyConfig = useMemo(() => {
    const cleanedSchedule: Record<string, string[]> = {};
    for (const dateKey of Object.keys(schedule).sort()) {
      const ids = schedule[dateKey]?.slice(0, maxDuty) ?? [];
      if (ids.length > 0) {
        cleanedSchedule[dateKey] = ids;
      }
    }

    return {
      updatedAt,
      nightShiftIds: defaultIds.slice(0, maxDuty),
      schedule: cleanedSchedule,
      customPharmacies,
    };
  }, [updatedAt, defaultIds, schedule, maxDuty, customPharmacies]);

  const jsonOutput = useMemo(
    () => JSON.stringify(dutyConfig, null, 2),
    [dutyConfig]
  );

  function showNotice(msg: string) {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 4000);
  }

  function updateDateIds(dateKey: string, nextIds: string[]) {
    setSchedule((prev) => {
      const copy = { ...prev };
      if (nextIds.length === 0) {
        delete copy[dateKey];
      } else {
        copy[dateKey] = nextIds.slice(0, maxDuty);
      }
      return copy;
    });
  }

  function togglePharmacy(id: string) {
    if (selectedIds.includes(id)) {
      updateDateIds(
        selectedDate,
        selectedIds.filter((item) => item !== id)
      );
      return;
    }

    if (selectedIds.length >= maxDuty) {
      showNotice(`Max ${maxDuty} pharmacies l nhar ${selectedDate}.`);
      return;
    }

    updateDateIds(selectedDate, [...selectedIds, id]);
  }

  function handleSetAsDefault() {
    if (selectedIds.length === 0) {
      showNotice("3zel b3da chi pharmacie f had nhar.");
      return;
    }
    setDefaultIds(selectedIds.slice(0, maxDuty));
    setUpdatedAt(selectedDate);
    showNotice("Wllat default fallback (nightShiftIds).");
  }

  function handleCopyFromDefault() {
    if (defaultIds.length === 0) {
      showNotice("Ma kaynch default ids.");
      return;
    }
    updateDateIds(selectedDate, defaultIds.slice(0, maxDuty));
    showNotice(`Copied default l ${selectedDate}.`);
  }

  function handleDeleteDate(dateKey: string) {
    updateDateIds(dateKey, []);
    showNotice(`T-ms7at date ${dateKey}.`);
  }

  function handleAddManual(e: React.FormEvent) {
    e.preventDefault();
    const trimmedAr = manualAr.trim();
    const trimmedFr = manualFr.trim();
    if (!trimmedAr && !trimmedFr) {
      showNotice("Dir smiya dyal pharmacie (FR aw AR).");
      return;
    }

    let id = slugifyId(trimmedFr || trimmedAr);
    if (allPharmacies.some((p) => p.id === id)) {
      id = `${id}-${Math.floor(100 + Math.random() * 900)}`;
    }

    const newItem: BasePharmacy = {
      id,
      nameAr: trimmedAr || trimmedFr,
      nameFr: trimmedFr || trimmedAr,
      district: manualDistrict.trim() || null,
      address: manualAddress.trim() || "Laayoune, Morocco",
      phone: manualPhone.trim().replace(/\s+/g, "") || null,
      normalHours: manualHours.trim() || null,
      lat: 0,
      lng: 0,
    };

    setCustomPharmacies((prev) => [newItem, ...prev]);

    if (selectedIds.length < maxDuty) {
      updateDateIds(selectedDate, [...selectedIds, newItem.id]);
      showNotice(`Tzadt w t-selectat l ${selectedDate}.`);
    } else {
      showNotice(`Tzadt f la liste (${selectedDate} deja fih ${maxDuty}).`);
    }

    setManualAr("");
    setManualFr("");
    setManualDistrict("");
    setManualAddress("");
    setManualPhone("");
    setManualHours("");
  }

  function handleRemoveCustom(id: string) {
    setCustomPharmacies((prev) => prev.filter((p) => p.id !== id));
    setDefaultIds((prev) => prev.filter((item) => item !== id));
    setSchedule((prev) => {
      const next: Record<string, string[]> = {};
      for (const [dateKey, ids] of Object.entries(prev)) {
        const filtered = ids.filter((item) => item !== id);
        if (filtered.length > 0) next[dateKey] = filtered;
      }
      return next;
    });
  }

  async function handleSaveLocal() {
    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/duty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: jsonOutput,
      });
      const data = await res.json();
      if (res.status === 401) {
        router.refresh();
        return;
      }
      if (!res.ok) {
        showNotice(data.error || "Ma t-saveatch. Dir Copy JSON.");
      } else {
        showNotice("Saved f src/data/duty.json.");
      }
    } catch {
      showNotice("Error f connection. Dir Copy JSON.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCopyJson() {
    try {
      await navigator.clipboard.writeText(jsonOutput);
      showNotice("JSON copied.");
    } catch {
      showNotice("Ma qderch y-copier. Selecti manual mn preview lta7t.");
    }
  }

  function handleDownloadJson() {
    const blob = new Blob([`${jsonOutput}\n`], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "duty.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  const customIds = new Set(customPharmacies.map((p) => p.id));

  return (
    <div className="space-y-6 pb-20" dir="ltr">
      <header className="glass-pill flex items-center justify-between gap-3 rounded-full px-4 py-2.5">
        <div className="flex items-center gap-3">
          <Link
            href={`/${locale}`}
            className="glass-subtle flex h-9 w-9 items-center justify-center rounded-full"
            aria-label="Back to home"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          </Link>
          <div>
            <h1
              className="text-sm font-bold sm:text-base"
              style={{ color: "var(--text-main)" }}
            >
              PharmaGard Admin
            </h1>
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              {selectedDate}: {selectedIds.length}/{maxDuty} selected
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="glass-subtle flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Logout</span>
        </button>
      </header>

      {statusMessage && (
        <div
          className="glass-pill rounded-2xl px-4 py-3 text-center text-xs font-medium"
          style={{ color: "var(--text-main)" }}
        >
          {statusMessage}
        </div>
      )}

      {/* Date schedule selector */}
      <section className="glass-frosted space-y-3 rounded-[28px] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 opacity-75" strokeWidth={1.75} />
            <h2
              className="text-sm font-semibold"
              style={{ color: "var(--text-main)" }}
            >
              Jadwal b tarikh (Africa/Casablanca)
            </h2>
          </div>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="glass-subtle rounded-full px-3 py-1.5 text-xs outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyFromDefault}
            className="glass-subtle rounded-full px-3 py-1.5 text-[11px] font-medium"
          >
            Load default l had nhar
          </button>
          <button
            type="button"
            onClick={handleSetAsDefault}
            className="glass-subtle rounded-full px-3 py-1.5 text-[11px] font-medium"
          >
            Khalli had 4 default (fallback)
          </button>
        </div>

        {scheduledDates.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {scheduledDates.map((dateKey) => {
              const isCurrent = dateKey === selectedDate;
              return (
                <div
                  key={dateKey}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] ${
                    isCurrent ? "btn-primary border-transparent" : "glass-subtle"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedDate(dateKey)}
                    className="tabular-nums font-medium"
                  >
                    {dateKey} ({schedule[dateKey].length})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteDate(dateKey)}
                    aria-label={`Delete ${dateKey}`}
                    className="opacity-70 hover:opacity-100"
                  >
                    <X className="h-3 w-3" strokeWidth={2} />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
          Fallback default ({updatedAt}): {defaultIds.length} pharmacies (kay-ban ila l-youm ma kanch f schedule).
        </p>
      </section>

      {/* Action buttons */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={handleSaveLocal}
          disabled={isSaving}
          className="btn-primary flex items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-semibold disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>{isSaving ? "Saving..." : "Save local"}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyJson}
          className="glass-subtle flex items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-semibold"
        >
          <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Copy JSON</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadJson}
          className="glass-subtle flex items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-semibold"
        >
          <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Download</span>
        </button>
      </div>

      {/* Manual add form */}
      <form
        onSubmit={handleAddManual}
        className="glass-frosted space-y-3 rounded-[28px] p-5"
      >
        <h2
          className="text-sm font-semibold"
          style={{ color: "var(--text-main)" }}
        >
          Zid pharmacie manuel (ila makanch f la liste)
        </h2>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <input
            type="text"
            value={manualFr}
            onChange={(e) => setManualFr(e.target.value)}
            placeholder="Nom FR (ex: Pharmacie Salam)"
            className="glass-subtle rounded-xl px-3.5 py-2.5 text-xs outline-none placeholder:opacity-60"
          />
          <input
            type="text"
            value={manualAr}
            onChange={(e) => setManualAr(e.target.value)}
            placeholder="الاسم بالعربية (مثال: صيدلية السلام)"
            dir="rtl"
            className="glass-subtle rounded-xl px-3.5 py-2.5 text-xs outline-none placeholder:opacity-60"
          />
          <input
            type="text"
            value={manualDistrict}
            onChange={(e) => setManualDistrict(e.target.value)}
            placeholder="Hay / District (optional)"
            className="glass-subtle rounded-xl px-3.5 py-2.5 text-xs outline-none placeholder:opacity-60"
          />
          <input
            type="text"
            value={manualPhone}
            onChange={(e) => setManualPhone(e.target.value)}
            placeholder="Phone (ex: +212528...)"
            className="glass-subtle rounded-xl px-3.5 py-2.5 text-xs outline-none placeholder:opacity-60"
          />
          <input
            type="text"
            value={manualAddress}
            onChange={(e) => setManualAddress(e.target.value)}
            placeholder="Adresse / Local"
            className="glass-subtle rounded-xl px-3.5 py-2.5 text-xs outline-none placeholder:opacity-60"
          />
          <input
            type="text"
            value={manualHours}
            onChange={(e) => setManualHours(e.target.value)}
            placeholder="Normal hours (optional)"
            className="glass-subtle rounded-xl px-3.5 py-2.5 text-xs outline-none placeholder:opacity-60"
          />
        </div>

        <button
          type="submit"
          className="btn-primary flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>Zid l liste + garde ({selectedDate})</span>
        </button>
      </form>

      {/* Selector list */}
      <section className="space-y-3">
        <div className="glass-pill flex items-center gap-2.5 rounded-full px-4 py-2.5">
          <Search
            className="h-4 w-4 shrink-0 opacity-65"
            style={{ color: "var(--text-main)" }}
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search among all pharmacies..."
            className="w-full bg-transparent text-xs outline-none placeholder:text-[var(--text-muted)]"
            style={{ color: "var(--text-main)" }}
          />
        </div>

        <div className="space-y-2.5">
          {filteredPharmacies.map((p) => {
            const isSelected = selectedIds.includes(p.id);
            const isCustom = customIds.has(p.id);

            return (
              <div
                key={p.id}
                className="glass-frosted flex items-center justify-between gap-3 rounded-2xl p-4"
                style={
                  isSelected
                    ? { borderColor: "var(--btn-primary-bg)" }
                    : undefined
                }
              >
                <button
                  type="button"
                  onClick={() => togglePharmacy(p.id)}
                  className="flex flex-1 items-center gap-3 text-left"
                >
                  <div
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
                      isSelected ? "btn-primary border-transparent" : ""
                    }`}
                    style={
                      isSelected
                        ? undefined
                        : { borderColor: "var(--border-glass-hover)" }
                    }
                  >
                    {isSelected && (
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p
                      className="truncate text-sm font-semibold"
                      style={{ color: "var(--text-main)" }}
                    >
                      {p.nameFr}
                      {isCustom ? " (Manual)" : ""}
                    </p>
                    <p
                      className="truncate text-xs"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {p.nameAr} {p.phone ? `· ${p.phone}` : ""}
                    </p>
                  </div>
                </button>

                {isCustom && (
                  <button
                    type="button"
                    onClick={() => handleRemoveCustom(p.id)}
                    className="glass-subtle flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                    aria-label="Remove custom pharmacy"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Live JSON preview */}
      <section className="glass-frosted space-y-2 rounded-[24px] p-4">
        <p
          className="text-xs font-semibold"
          style={{ color: "var(--text-main)" }}
        >
          src/data/duty.json preview
        </p>
        <pre
          className="overflow-x-auto rounded-xl p-3 text-[11px]"
          style={{
            backgroundColor: "var(--surface-subtle)",
            color: "var(--text-main)",
          }}
        >
          {jsonOutput}
        </pre>
      </section>
    </div>
  );
}