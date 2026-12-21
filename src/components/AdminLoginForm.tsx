"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";

interface AdminLoginFormProps {
  locale: string;
  isConfigured: boolean;
}

export function AdminLoginForm({ locale, isConfigured }: AdminLoginFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ma t-qderch t-dkhol.");
        return;
      }

      setPassword("");
      router.refresh();
    } catch {
      setError("Mochkil f connection.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6 py-12" dir="ltr">
      <div className="glass-pill flex items-center gap-3 rounded-full px-4 py-2.5">
        <Link
          href={`/${locale}`}
          className="glass-subtle flex h-9 w-9 items-center justify-center rounded-full"
          aria-label="Back to home"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        </Link>
        <div>
          <h1
            className="text-sm font-bold"
            style={{ color: "var(--text-main)" }}
          >
            PharmaGard Admin
          </h1>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Protected area
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="glass-frosted space-y-4 rounded-[28px] p-6"
      >
        <div className="flex items-center gap-2.5">
          <div className="glass-subtle flex h-10 w-10 items-center justify-center rounded-full">
            <Lock className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <h2
              className="text-base font-semibold"
              style={{ color: "var(--text-main)" }}
            >
              Admin Login
            </h2>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Dkhel ADMIN_SECRET bach t-gerer garde.
            </p>
          </div>
        </div>

        {!isConfigured && (
          <div
            className="rounded-2xl border px-3.5 py-2.5 text-xs"
            style={{
              backgroundColor: "var(--surface-subtle)",
              borderColor: "var(--border-glass-hover)",
              color: "var(--text-main)",
            }}
          >
            ADMIN_SECRET baqi ma m-setiyach f .env (aw Vercel Environment Variables).
          </div>
        )}

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Admin password"
          autoComplete="current-password"
          required
          disabled={!isConfigured || isSubmitting}
          className="glass-subtle w-full rounded-xl px-4 py-3 text-sm outline-none placeholder:opacity-60 disabled:opacity-50"
        />

        {error && (
          <p className="text-xs font-medium text-red-400">{error}</p>
        )}

        <button
          type="submit"
          disabled={!isConfigured || isSubmitting || !password}
          className="btn-primary w-full rounded-full px-4 py-3 text-sm font-semibold disabled:opacity-50"
        >
          {isSubmitting ? "Checking..." : "Dkhol"}
        </button>
      </form>
    </div>
  );
}