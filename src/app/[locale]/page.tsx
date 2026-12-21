import { getTranslations } from "next-intl/server";
import { HomeClient } from "@/components/HomeClient";
import { type PharmacyItem } from "@/components/PharmacyCard";
import {
  getBasePharmacies,
  mergePharmacies,
  readDutyConfig,
  resolveActiveDuty,
} from "@/lib/pharmacy-store";

export const dynamic = "force-dynamic";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale });

  const basePharmacies = getBasePharmacies();
  const duty = await readDutyConfig();
  const allPharmacies = mergePharmacies(basePharmacies, duty.customPharmacies);
  const active = resolveActiveDuty(duty);
  const activeSet = new Set(active.ids);

  const pharmacies: PharmacyItem[] = allPharmacies.map((p) => ({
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

  return (
    <HomeClient
      initialPharmacies={pharmacies}
      locale={locale}
      texts={{
        brandName: t("brand.name"),
        cityLabel: t("header.cityLabel"),
        nightShift: t("header.nightShift"),
        allPharmacies: t("header.allPharmacies"),
        updatedAt: active.date || t("header.updatedAt"),
        mapView: t("header.mapView"),
        findNearest: t("actions.findNearest"),
        locating: t("actions.locating"),
        searchPlaceholder: t("actions.searchPlaceholder"),
        disclaimer: t("footer.disclaimer"),
        card: {
          openNow: t("card.openNow"),
          regularHours: t("card.regularHours"),
          call: t("actions.call"),
          directions: t("actions.directions"),
          km: t("card.km"),
        },
      }}
    />
  );
}