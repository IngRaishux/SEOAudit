'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SignOutButton } from '@/components/SignOutButton';
import { useI18n, useCurrentLanguage } from '@/lib/i18n/useI18n';
import { landingPath, routeLanguageForPath } from '@/lib/i18n/language';
import { translations, type Language } from '@/lib/i18n/ui';
import { languageSwitcherTarget } from '@/lib/navigation/languageSwitcher';
import type { NavItem } from '@/lib/navigation/publicNav';
import { RiLoginBoxLine } from '@remixicon/react';
import { BrandLogo } from '@/components/BrandLogo';
import { LandingLanguageSwitcher } from '@/components/navigation/LandingLanguageSwitcher';
import { GuestPublicActions, MobileMenu, PublicNavLinks } from '@/components/navigation/PublicNav';
import { BRAND_NAME } from '@/lib/brand';

interface HeaderProps {
  currentOrganization?: string;
  currentOrgId?: string;
  /** Enlaces del menú público por idioma, calculados en el servidor (ver `publicNavItems`). */
  navItems?: Record<Language, NavItem[]>;
  /** Rutas públicas traducidas con selector ES/EN, calculadas en el servidor (ver `toolLanguagePairs`). */
  translatedPaths?: Record<Language, string>[];
  /** Herramientas gratuitas activas: "Analizar gratis" en lugar de "Empezar gratis". */
  analyzerEnabled?: boolean;
}

export function Header({ currentOrganization, currentOrgId, navItems, translatedPaths, analyzerEnabled = false }: HeaderProps) {
  const { data: session } = useSession();
  const lang = useCurrentLanguage();
  const { t } = useI18n(lang);
  const pathname = usePathname() ?? '';
  const switcherTarget = languageSwitcherTarget(pathname, translatedPaths);
  // Páginas públicas (landing, contenido, blog): menú del sitio. Aplicación y autenticación: null
  const publicLanguage = navItems ? routeLanguageForPath(pathname) : null;
  const publicItems = publicLanguage && navItems ? navItems[publicLanguage] : [];
  // Un nombre largo se recorta para no sacar los botones de la pantalla; en las páginas públicas,
  // más, porque comparte fila con el menú
  const nameWidth = publicLanguage ? 'lg:max-w-48' : 'lg:max-w-md';
  const languageSwitcher = switcherTarget ? (
    <LandingLanguageSwitcher current={switcherTarget.current} paths={switcherTarget.paths} label={t('home.languageSwitcher.label')} />
  ) : null;

  if (publicLanguage && !session) {
    const texts = translations[publicLanguage].publicNav;
    return (
      <header className="navbar px-1 sm:px-2 bg-base-100 border-b border-base-300 sticky top-0 z-40">
        <div className="navbar-start w-auto flex-1 min-w-0">
          {/* <a> nativo: vuelve a la landing del idioma recargando el layout */}
          <a href={landingPath(publicLanguage)} aria-label={BRAND_NAME} className="btn btn-ghost px-2 sm:px-4 text-lg lg:text-xl font-bold text-base-content">
            <BrandLogo compact />
          </a>
        </div>
        <div className="navbar-center">
          <PublicNavLinks items={publicItems} label={texts.menuLabel} />
        </div>
        <div className="navbar-end w-auto flex-1 gap-2">
          <GuestPublicActions
            lang={publicLanguage}
            items={publicItems}
            analyzerEnabled={analyzerEnabled}
            languageSwitcher={languageSwitcher}
          />
        </div>
      </header>
    );
  }

  return (
    <header className="navbar px-1 sm:px-2 bg-base-100 border-b border-base-300 sticky top-0 z-40">
      {/* Por debajo de sm solo el icono: el texto chocaba con el selector de idioma y los botones */}
      <div className="flex-1 min-w-0 flex items-center gap-1">
        {session ? (
          <Link href="/organizations" aria-label={BRAND_NAME} className="btn btn-ghost px-2 sm:px-4 text-lg lg:text-xl font-bold text-base-content">
            <BrandLogo compact />
          </Link>
        ) : (
          // <a> nativo: vuelve a la landing del idioma actual recargando el layout
          <a href={landingPath(lang)} aria-label={BRAND_NAME} className="btn btn-ghost px-2 sm:px-4 text-lg lg:text-xl font-bold text-base-content">
            <BrandLogo compact />
          </a>
        )}
        {/* Con sesión en una página pública: los enlaces del sitio junto a los accesos de la aplicación */}
        {publicLanguage && (
          <PublicNavLinks items={publicItems} label={translations[publicLanguage].publicNav.menuLabel} withSession={Boolean(session)} />
        )}
      </div>

      <div className="flex-none gap-1 sm:gap-2">
        {languageSwitcher && <div className={publicLanguage ? 'hidden xl:block' : undefined}>{languageSwitcher}</div>}
        {session ? (
          <>
            {/* User Info - Hidden on mobile */}
            <div className="hidden md:flex flex-col items-end px-4">
              <p
                title={session.user?.name || session.user?.email || undefined}
                className={`text-xs lg:text-sm font-medium text-base-content truncate max-w-24 ${nameWidth}`}
              >
                {session.user?.name || session.user?.email}
              </p>
              {currentOrganization && (
                <p className={`text-xs text-base-content/70 truncate max-w-24 ${nameWidth}`}>
                  {currentOrganization}
                </p>
              )}
            </div>

            {/* Links - Hidden on small screens */}
            <div className="hidden sm:flex gap-2">
              <Link
                href="/organizations"
                className="btn btn-ghost btn-sm text-xs lg:text-sm"
              >
                {t('common.organizations')}
              </Link>
              <Link
                href={currentOrgId ? `/settings?org=${currentOrgId}` : '/settings'}
                className="btn btn-ghost btn-sm text-xs lg:text-sm"
              >
                {t('common.settings')}
              </Link>
            </div>

            {/* Sign Out */}
            <SignOutButton />

            {publicLanguage && (
              <MobileMenu items={publicItems} texts={translations[publicLanguage].publicNav} withSession>
                {() => languageSwitcher && <div className="px-4 py-2">{languageSwitcher}</div>}
              </MobileMenu>
            )}
          </>
        ) : (
          <>
            {/* En pantallas pequeñas los dos enlaces de texto se sustituyen por un icono de acceso */}
            <Link
              href="/login"
              aria-label={t('auth.login')}
              title={t('auth.login')}
              className="btn btn-ghost btn-sm btn-square sm:hidden"
            >
              <RiLoginBoxLine className="size-5" aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className="hidden sm:inline-flex btn btn-ghost btn-sm text-xs lg:text-sm"
            >
              {t('auth.login')}
            </Link>
            <Link
              href="/register"
              className="hidden sm:inline-flex btn btn-primary btn-sm text-xs lg:text-sm"
            >
              {t('auth.signUp')}
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
