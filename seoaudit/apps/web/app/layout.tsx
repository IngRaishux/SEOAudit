import type { Metadata } from "next";
import "./globals.css";
import { CrawlProvider } from "@/lib/CrawlContext";
import { SessionProvider, Toaster } from "@seo-optimizer/ui";
import { Header } from "@/components/Header";
import { Analytics } from "@/components/analytics/Analytics";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { getRequestLanguage, getServerTranslations } from "@/lib/i18n/server";
import { privacyPath } from "@/lib/content/legal";
import { BRAND_NAME, siteUrl } from "@/lib/brand";

export async function generateMetadata(): Promise<Metadata> {
  const { home } = getServerTranslations(await getRequestLanguage());
  return {
    metadataBase: siteUrl(),
    title: { default: BRAND_NAME, template: `%s · ${BRAND_NAME}` },
    description: home.footer.tagline,
    openGraph: { siteName: BRAND_NAME, type: "website" },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await getRequestLanguage();
  // Solo se define en producción: sin ella no hay Analytics ni aviso de cookies
  const measurementId = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang={lang} data-theme="cupcake-blue" className="antialiased">
      <body>
        <LanguageProvider initialLanguage={lang}>
          <SessionProvider>
            <Header />
            <CrawlProvider>{children}</CrawlProvider>
          </SessionProvider>
          <Toaster />
          {measurementId && (
            <Analytics measurementId={measurementId} privacyPaths={{ es: privacyPath("es"), en: privacyPath("en") }} />
          )}
        </LanguageProvider>
      </body>
    </html>
  );
}