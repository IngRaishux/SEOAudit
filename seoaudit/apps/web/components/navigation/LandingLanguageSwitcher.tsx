import type { Language } from '@/lib/i18n/ui';
import type { LanguageSwitcherTarget } from '@/lib/navigation/languageSwitcher';

const LANDING_LANGUAGES: Language[] = ['es', 'en'];

/** Enlaces <a> nativos: cambiar de idioma exige recargar el root layout (lang y provider). */
export function LandingLanguageSwitcher({ current, paths, label }: LanguageSwitcherTarget & { label: string }) {
  return (
    <nav aria-label={label} className="join">
      {LANDING_LANGUAGES.map((lang) => (
        <a
          key={lang}
          href={paths[lang]}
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
