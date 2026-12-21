"use client";

import { PharmacyCard, type PharmacyItem } from "./PharmacyCard";

interface StackedCardsListProps {
  pharmacies: PharmacyItem[];
  locale: string;
  labels: {
    openNow: string;
    regularHours: string;
    call: string;
    directions: string;
    km: string;
  };
}

const EMPTY_MESSAGES: Record<string, string> = {
  ar: "لا توجد صيدليات مطابقة لبحثك.",
  fr: "Aucune pharmacie ne correspond à votre recherche.",
  en: "No pharmacies match your search.",
};

export function StackedCardsList({
  pharmacies,
  locale,
  labels,
}: StackedCardsListProps) {
  if (pharmacies.length === 0) {
    return (
      <div
        className="glass-frosted rounded-[28px] px-5 py-10 text-center text-sm"
        style={{ color: "var(--text-muted)" }}
      >
        {EMPTY_MESSAGES[locale] ?? EMPTY_MESSAGES.en}
      </div>
    );
  }

  return (
    <section className="space-y-4" aria-live="polite">
      {pharmacies.map((pharmacy) => (
        <PharmacyCard
          key={pharmacy.id}
          pharmacy={pharmacy}
          locale={locale}
          labels={labels}
        />
      ))}
    </section>
  );
}