import { redirect } from "next/navigation";

interface MapPageProps {
  params: Promise<{ locale: string }>;
}

export default async function MapPage({ params }: MapPageProps) {
  const { locale } = await params;
  redirect(`/${locale}`);
}