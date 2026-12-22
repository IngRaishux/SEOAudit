import { getServerSession } from 'next-auth/next';
import { headers } from 'next/headers';
import type { Session } from 'next-auth';
import { handler } from '@/lib/auth/auth';
import { freeToolsEnabled, turnstileSiteKey } from '@/lib/free/config';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';
import { Faq } from './Faq';
import { FinalCta } from './FinalCta';
import { FreeTools } from './FreeTools';
import { Footer } from './Footer';
import { Hero } from './Hero';
import { HowItWorks } from './HowItWorks';
import { LanguageAlert } from './LanguageAlert';
import { LandingMotion } from './LandingMotion';
import { LanguageSync } from './LanguageSync';
import { MobileActionBar } from './MobileActionBar';
import { Plans } from './Plans';
import { Tools } from './Tools';
import { UseCases } from './UseCases';

/** Landing pública, renderizada en el servidor; `/` y `/en` solo cambian `lang`. */
export async function Landing({ lang }: { lang: Language }) {
  // Sesión resuelta en el servidor: evita el parpadeo de los CTA mientras carga useSession
  const session = (await getServerSession(handler)) as Session | null;
  const isAuthenticated = Boolean(session?.user);
  const acceptLanguage = (await headers()).get('accept-language');
  const translations = getServerTranslations(lang);
  const texts = translations.home;
  const section = { texts, lang };
  // Mismo criterio que FreeAnalyzerBlock: sin analizador, el hero y la llamada final no muestran el campo
  const analyzerEnabled = freeToolsEnabled() && turnstileSiteKey() !== null;
  const showActionBar = !isAuthenticated && analyzerEnabled;

  return (
    // pb-16: la barra fija de móvil no tapa el final del pie
    <main className={`bg-base-100 ${showActionBar ? 'pb-16 sm:pb-0' : ''}`}>
      <LanguageSync lang={lang} />
      <LanguageAlert lang={lang} acceptLanguage={acceptLanguage} />
      {/* Sin JavaScript no hay animación: el hero se muestra desde el principio */}
      <noscript
        dangerouslySetInnerHTML={{ __html: "<style>[data-motion='hero']{visibility:visible;animation:none}</style>" }}
      />
      <LandingMotion>
        <Hero {...section} isAuthenticated={isAuthenticated} analyzerEnabled={analyzerEnabled} />
        <HowItWorks {...section} />
        <Tools {...section} />
        <FreeTools {...section} />
        <UseCases {...section} />
        <Plans {...section} isAuthenticated={isAuthenticated} analyzerEnabled={analyzerEnabled} />
        <Faq {...section} />
        <FinalCta {...section} isAuthenticated={isAuthenticated} analyzerEnabled={analyzerEnabled} />
      </LandingMotion>
      <Footer {...section} onLanding />
      {showActionBar && (
        <MobileActionBar analyzeLabel={translations.publicNav.analyze} label={translations.publicNav.actionBar} />
      )}
    </main>
  );
}
