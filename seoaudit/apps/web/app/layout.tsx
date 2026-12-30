import type { Metadata } from "next";
import "./globals.css";
import { CrawlProvider } from "@/lib/CrawlContext";
import { SessionProvider } from "@seo-optimizer/ui";
import { AppToaster } from "@/components/AppToaster";
import { Header } from "@/components/Header";
import { Analytics } from "@/components/analytics/Analytics";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { getRequestLanguage, getServerTranslations } from "@/lib/i18n/server";
import { privacyPath } from "@/lib/content/legal";
import { BRAND_NAME, siteUrl } from "@/lib/brand";
import { fallbackOpenGraph } from "@/lib/landingMetadata";
import { publishedContent } from "@/lib/content";
import { freeToolsEnabled, turnstileSiteKey } from "@/lib/free/config";
import { publicNavItems } from "@/lib/navigation/publicNav";
import { toolLanguagePairs } from "@/lib/navigation/toolLanguagePairs";
import type { Language } from "@/lib/i18n/ui";

/** Enlaces del menú público por idioma: el Header es cliente y no puede leer el contenido publicado. */
function navItemsByLanguage(): Record<Language, ReturnType<typeof publicNavItems>> {
  const forLanguage = (lang: Language) =>
    publicNavItems(lang, {
      hasPosts: publishedContent({ kind: "post", lang }).length > 0,
      hasTools: publishedContent({ kind: "tool", lang }).length > 0,
    });
  return { es: forLanguage("es"), en: forLanguage("en") };
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getRequestLanguage();
  const { home } = getServerTranslations(lang);
  return {
    metadataBase: siteUrl(),
    title: { default: BRAND_NAME, template: `%s · ${BRAND_NAME}` },
    description: home.footer.tagline,
    // Sin esta imagen, /login y /register heredan app/opengraph-image.tsx, que siempre está en español
    openGraph: fallbackOpenGraph(lang),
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
  const analyzerEnabled = freeToolsEnabled() && turnstileSiteKey() !== null;

  return (
    <html lang={lang} data-theme="cupcake-blue" className="antialiased">
      <body>
        <LanguageProvider initialLanguage={lang}>
          <SessionProvider>
            <Header
              navItems={navItemsByLanguage()}
              translatedPaths={toolLanguagePairs(publishedContent({ kind: "tool" }))}
              analyzerEnabled={analyzerEnabled}
            />
            <CrawlProvider>{children}</CrawlProvider>
          </SessionProvider>
          <AppToaster />
          {measurementId && (
            <Analytics measurementId={measurementId} privacyPaths={{ es: privacyPath("es"), en: privacyPath("en") }} />
          )}
        </LanguageProvider>
      </body>
    </html>
  );
}