import { landingPath } from '@/lib/i18n/language';
import type { Language } from '@/lib/i18n/ui';

const LANDING_LANGUAGES: Language[] = ['es', 'en'];

/** Enlaces <a> nativos: cambiar de idioma exige recargar el root layout (lang y provider). */
export function LandingLanguageSwitcher({ current, label }: { current: Language; label: string }) {
  return (
    <nav aria-label={label} className="join">
      {LANDING_LANGUAGES.map((lang) => (
        <a
          key={lang}
          href={landingPath(lang)}
          hrefLang={lang}
          lang={lang}
          aria-current={lang === current ? 'page' : undefined}
          className={`join-item btn btn-xs sm:btn-sm ${lang === current ? 'btn-active btn-neutral' : 'btn-ghost'}`}
        >
          {lang.toUpperCase()}
        </a>
      ))}
    </nav>
  );
}
