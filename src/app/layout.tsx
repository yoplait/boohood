import type { Metadata, Viewport } from "next";
import { Creepster, Lato } from "next/font/google";
import "./globals.css";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { I18nProvider } from "@/i18n/client";
import { getI18n } from "@/i18n/server";

const creepster = Creepster({
  variable: "--font-creepster",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const lato = Lato({
  variable: "--font-lato",
  weight: ["400", "700", "900"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "BooHood", template: "%s · BooHood" },
  description:
    "Connecting neighbors through spooky recipes, allergy awareness, and the magic of Halloween.",
  applicationName: "BooHood",
  // Google Search Console ownership tags (public values), one per property:
  // boohood.app (primary) and boohood.faresoft.tech (kept active).
  verification: {
    google: ["-YwNEfiKGcgkWs4td_EKWd1ufHvi47bp-b-5XcG5Xtw", "K5w5hPX9n07Y46wQRAxAHdPwBiBnTAjh5_onALheSU8"],
  },
  metadataBase: new URL(process.env.APP_URL ?? "https://boohood.app"),
};

export const viewport: Viewport = {
  themeColor: "#0d0b1a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { locale, t } = await getI18n();
  return (
    <html lang={locale} data-theme="halloween" className={`${creepster.variable} ${lato.variable} antialiased`}>
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:font-bold focus:text-accent-ink"
        >
          {t.common.skip}
        </a>
        <I18nProvider locale={locale}>{children}</I18nProvider>
        <SiteAnalytics />
      </body>
    </html>
  );
}
