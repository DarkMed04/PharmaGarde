"use client";

import { usePathname, useRouter } from "next/navigation";

const LOCALES = [
  { code: "ar", label: "AR" },
  { code: "fr", label: "FR" },
  { code: "en", label: "EN" },
] as const;

interface LanguageSwitcherProps {
  currentLocale: string;
}

export function LanguageSwitcher({ currentLocale }: LanguageSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();

  function handleSwitch(nextLocale: string) {
    if (nextLocale === currentLocale) return;

    const segments = pathname.split("/");
    if (segments[1] && ["ar", "fr", "en"].includes(segments[1])) {
      segments[1] = nextLocale;
    } else {
      segments.splice(1, 0, nextLocale);
    }

    router.push(segments.join("/") || `/${nextLocale}`);
  }

  return (
    <div
      dir="ltr"
      role="group"
      aria-label="Language switcher"
      className="inline-flex items-center rounded-full border p-1"
      style={{
        backgroundColor: "var(--surface-subtle)",
        borderColor: "var(--border-glass)",
      }}
    >
      {LOCALES.map((loc) => {
        const isActive = loc.code === currentLocale;
        return (
          <button
            key={loc.code}
            type="button"
            onClick={() => handleSwitch(loc.code)}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold tracking-wider transition ${
              isActive ? "btn-primary" : "opacity-70 hover:opacity-100"
            }`}
            style={isActive ? undefined : { color: "var(--text-main)" }}
          >
            {loc.label}
          </button>
        );
      })}
    </div>
  );
}