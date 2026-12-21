import type { Metadata } from "next";
import { AdminClient } from "@/components/AdminClient";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { isAdminAuthenticated, isAdminConfigured } from "@/lib/admin-auth";
import {
  MAX_DUTY_PHARMACIES,
  getBasePharmacies,
  getMoroccoDateKey,
  readDutyConfig,
} from "@/lib/pharmacy-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin | PharmaGard",
  robots: { index: false, follow: false },
};

interface AdminPageProps {
  params: Promise<{ locale: string }>;
}

export default async function AdminPage({ params }: AdminPageProps) {
  const { locale } = await params;
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return (
      <AdminLoginForm
        locale={locale}
        isConfigured={isAdminConfigured()}
      />
    );
  }

  const basePharmacies = getBasePharmacies();
  const initialDuty = await readDutyConfig();
  const todayKey = getMoroccoDateKey();

  return (
    <AdminClient
      locale={locale}
      maxDuty={MAX_DUTY_PHARMACIES}
      todayKey={todayKey}
      basePharmacies={basePharmacies}
      initialDuty={initialDuty}
    />
  );
}