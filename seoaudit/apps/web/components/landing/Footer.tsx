import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { CookieSettingsButton } from '@/components/analytics/CookieSettingsButton';
import { agencyPath } from '@/lib/agencies/paths';
import { blogIndexPath, contentPath, publishedContent } from '@/lib/content';
import { privacyPath } from '@/lib/content/legal';
import { landingPath } from '@/lib/i18n/language';
import { getServerTranslations } from '@/lib/i18n/server';
import type { SectionProps } from './types';

/**
 * Pie del sitio público (landing, páginas de contenido y blog). Fuera de la landing, los enlaces de
 * sección apuntan a la landing del idioma. "Recursos" enlaza al contenido publicado y al blog del
 * idioma, y se oculta si no hay nada.
 */
export function Footer({ texts, lang, onLanding = false }: SectionProps & { onLanding?: boolean }) {
  const { footer, hero } = texts;
  const resources = getServerTranslations(lang).content.footer;
  const section = (anchor: string) => (onLanding ? `#${anchor}` : `${landingPath(lang)}#${anchor}`);
  const pages = publishedContent({ kind: 'page', lang }).filter((page) => !page.noindex);
  const privacy = privacyPath(lang);
  const hasPosts = publishedContent({ kind: 'post', lang }).length > 0;

  return (
    <footer className="footer p-10 bg-neutral text-neutral-content">
      <aside>
        <p className="text-xl font-bold">
          <BrandLogo iconClassName="size-6" />
        </p>
        <p className="max-w-xs opacity-80">{footer.tagline}</p>
      </aside>
      <nav>
        <h6 className="footer-title">{footer.product}</h6>
        <a href={section('tools')} className="link link-hover">{footer.tools}</a>
        <a href={section('how-it-works')} className="link link-hover">{footer.howItWorks}</a>
        <Link href={agencyPath(lang)} className="link link-hover">{footer.agencies}</Link>
        <a href={section('faq')} className="link link-hover">{footer.faq}</a>
      </nav>
      {(pages.length > 0 || hasPosts) && (
        <nav>
          <h6 className="footer-title">{resources.resources}</h6>
          {pages.map((page) => (
            <Link key={page.slug} href={contentPath(page)} className="link link-hover">
              {page.navTitle ?? page.title}
            </Link>
          ))}
          {hasPosts && (
            <Link href={blogIndexPath(lang)} className="link link-hover">
              {resources.blog}
            </Link>
          )}
        </nav>
      )}
      <nav>
        <h6 className="footer-title">{footer.account}</h6>
        <Link href="/register" className="link link-hover">{hero.ctaPrimaryGuest}</Link>
        <Link href="/login" className="link link-hover">{getServerTranslations(lang).auth.login}</Link>
        {privacy && (
          <Link href={privacy} className="link link-hover">{getServerTranslations(lang).consent.privacy}</Link>
        )}
        {process.env.NEXT_PUBLIC_GA_ID && (
          <CookieSettingsButton label={getServerTranslations(lang).consent.settings} />
        )}
      </nav>
    </footer>
  );
}
