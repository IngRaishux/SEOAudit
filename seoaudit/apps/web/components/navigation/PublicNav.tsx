'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { RiCloseLine, RiMenuLine } from '@remixicon/react';
import { onHeroLinkClick } from '@/components/landing/heroAnchor';
import { HERO_ANCHOR } from '@/lib/landing/analyzeHandoff';
import { landingPath } from '@/lib/i18n/language';
import { translations, type Language } from '@/lib/i18n/ui';
import type { NavItem } from '@/lib/navigation/publicNav';

type PublicNavTexts = (typeof translations)[Language]['publicNav'];

/**
 * Enlaces de navegación en escritorio, desde `lg`: por debajo no caben y los lleva `MobileMenu`. Con
 * sesión (`withSession`, igual en los dos) el corte es `xl`: comparten fila con los accesos de la aplicación.
 */
export function PublicNavLinks({ items, label, withSession = false }: { items: NavItem[]; label: string; withSession?: boolean }) {
  if (items.length === 0) return null;
  return (
    <nav aria-label={label} className={`hidden ${withSession ? 'xl:flex' : 'lg:flex'}`}>
      <ul className="menu menu-horizontal flex-nowrap whitespace-nowrap gap-1 px-1">
        {items.map((item) => (
          <li key={item.key}>
            <a href={item.href}>{item.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** "Analizar gratis" lleva al campo del hero; sin analizador, "Empezar gratis" a `/register`. */
export function PrimaryAction({
  lang,
  texts,
  analyzerEnabled,
  className,
  onNavigate,
}: {
  lang: Language;
  texts: PublicNavTexts;
  analyzerEnabled: boolean;
  className: string;
  onNavigate?: () => void;
}) {
  if (!analyzerEnabled) {
    return (
      <Link href="/register" className={className} onClick={onNavigate}>
        {texts.startFree}
      </Link>
    );
  }
  return (
    <a
      href={`${landingPath(lang)}#${HERO_ANCHOR}`}
      className={className}
      onClick={(event) => {
        onNavigate?.();
        onHeroLinkClick(event);
      }}
    >
      {texts.analyze}
    </a>
  );
}

/**
 * Menú plegable por debajo de `lg` (`xl` con sesión). Controlado por estado (no el truco de `:focus` de daisyUI) para
 * anunciar si está abierto y cerrarse con Escape, al pulsar fuera o al elegir un enlace.
 */
export function MobileMenu({
  items,
  texts,
  withSession = false,
  children,
}: {
  items: NavItem[];
  texts: PublicNavTexts;
  withSession?: boolean;
  /** Accesos extra al final del panel (iniciar sesión, selector de idioma…). Reciben `close`. */
  children?: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  return (
    <div ref={wrapperRef} className={`relative ${withSession ? 'xl:hidden' : 'lg:hidden'}`}>
      <button
        ref={buttonRef}
        type="button"
        className="btn btn-ghost btn-square"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? texts.closeMenu : texts.openMenu}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <RiCloseLine className="size-6" aria-hidden="true" /> : <RiMenuLine className="size-6" aria-hidden="true" />}
      </button>
      <nav
        id={panelId}
        aria-label={texts.menuLabel}
        hidden={!open}
        className="absolute right-0 top-full mt-2 w-64 max-w-[calc(100vw-1rem)] rounded-box border border-base-300 bg-base-100 p-2 shadow-lg z-50"
      >
        <ul className="menu w-full p-0">
          {items.map((item) => (
            <li key={item.key}>
              <a href={item.href} onClick={close}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        {children?.(close)}
      </nav>
    </div>
  );
}

/** Acciones de un visitante sin sesión en las páginas públicas: escritorio y menú móvil. */
export function GuestPublicActions({
  lang,
  items,
  analyzerEnabled,
  languageSwitcher,
}: {
  lang: Language;
  items: NavItem[];
  analyzerEnabled: boolean;
  /** Selector de idioma, solo en la landing. */
  languageSwitcher: ReactNode;
}) {
  const texts = translations[lang].publicNav;

  return (
    <>
      {/* Entre `sm` y `lg` solo queda la acción principal junto al botón de menú. nowrap en todo el grupo:
          el header reserva su ancho real en vez de partir los textos o cortar el botón */}
      <div className="hidden sm:flex items-center gap-3 whitespace-nowrap">
        <div className="hidden lg:flex items-center gap-3">
          {languageSwitcher}
          <Link href="/login" className="link link-hover text-sm">
            {texts.login}
          </Link>
        </div>
        <PrimaryAction lang={lang} texts={texts} analyzerEnabled={analyzerEnabled} className="btn btn-primary btn-sm" />
      </div>
      <MobileMenu items={items} texts={texts}>
        {(close) => (
          <>
            <ul className="menu w-full p-0 border-t border-base-300 mt-2 pt-2">
              <li>
                <Link href="/login" onClick={close}>
                  {texts.login}
                </Link>
              </li>
            </ul>
            {languageSwitcher && <div className="px-4 py-2">{languageSwitcher}</div>}
          </>
        )}
      </MobileMenu>
    </>
  );
}
