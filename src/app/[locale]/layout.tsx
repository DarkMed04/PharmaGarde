import type { Metadata } from "next";
import { Inter, IBM_Plex_Sans_Arabic } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { AmbientBackground } from "@/components/AmbientBackground";
import { GlitchTransition } from "@/components/GlitchTransition";
import "../globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PharmaGard | صيدليات الحراسة في المغرب",
  description: "أقرب صيدلية حراسة مفتوحة الآن في مدينتك",
};

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "ar" | "fr" | "en")) {
    notFound();
  }

  const messages = await getMessages();
  const dir = locale === "ar" ? "rtl" : "ltr";
  const fontClass = locale === "ar" ? "font-arabic" : "font-latin";

  return (
    <html
      lang={locale}
      dir={dir}
      suppressHydrationWarning
      className={`${inter.variable} ${ibmPlexArabic.variable}`}
    >
      <body className={`${fontClass} relative min-h-screen antialiased`}>
        <NextIntlClientProvider messages={messages}>
          <AmbientBackground />
          <GlitchTransition locale={locale}>
            <main className="relative z-10 mx-auto max-w-2xl px-4 pb-16 pt-6">
              {children}
            </main>
          </GlitchTransition>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}