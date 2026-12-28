import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { CookieSettingsButton } from '@/components/analytics/CookieSettingsButton';
import { agencyPath } from '@/lib/agencies/paths';
import { blogIndexPath, contentPath, publishedContent } from '@/lib/content';
import { COMPANY_SLUGS, legalPath } from '@/lib/content/legal';
import { landingPath } from '@/lib/i18n/language';
import { getServerTranslations } from '@/lib/i18n/server';
import type { SectionProps } from './types';

/**
 * Pie del sitio público (landing, páginas de contenido y blog). Fuera de la landing, los enlaces de
 * sección apuntan a la landing del idioma. "Recursos" enlaza al contenido publicado y al blog del
 * idioma, y se oculta si no hay nada; las páginas legales y de empresa van en "Empresa".
 */
export function Footer({ texts, lang, onLanding = false }: SectionProps & { onLanding?: boolean }) {
  const { footer, hero } = texts;
  const { auth, consent, content } = getServerTranslations(lang);
  const resources = content.footer;
  const section = (anchor: string) => (onLanding ? `#${anchor}` : `${landingPath(lang)}#${anchor}`);
  const pages = publishedContent({ kind: 'page', lang }).filter((page) => !page.noindex && !COMPANY_SLUGS.has(page.slug));
  // Una página que aún no existe (o es un borrador en producción) no se enlaza
  const company = [
    { href: legalPath('about', lang), label: footer.about },
    { href: legalPath('contact', lang), label: footer.contact },
    { href: legalPath('privacy', lang), label: consent.privacy },
    { href: legalPath('terms', lang), label: footer.terms },
  ].flatMap(({ href, label }) => (href ? [{ href, label }] : []));
  const showCookies = Boolean(process.env.NEXT_PUBLIC_GA_ID);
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
      {(company.length > 0 || showCookies) && (
        <nav>
          <h6 className="footer-title">{footer.company}</h6>
          {company.map(({ href, label }) => (
            <Link key={href} href={href} className="link link-hover">{label}</Link>
          ))}
          {showCookies && <CookieSettingsButton label={consent.settings} />}
        </nav>
      )}
      <nav>
        <h6 className="footer-title">{footer.account}</h6>
        <Link href="/register" className="link link-hover">{hero.ctaPrimaryGuest}</Link>
        <Link href="/login" className="link link-hover">{auth.login}</Link>
      </nav>
    </footer>
  );
}
