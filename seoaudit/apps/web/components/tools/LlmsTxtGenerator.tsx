'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { RiMagicLine, RiRefreshLine } from '@remixicon/react';
import { fill } from '@/components/content/format';
import { FormField } from '@/components/auth/FormField';
import { useTurnstile } from '@/components/landing/useTurnstile';
import { trackLimitReached } from '@/lib/analytics/freeTools';
import { trackEvent } from '@/lib/analytics/gtag';
import { isValidEmail } from '@/lib/free/email';
import { parseSiteInput } from '@/lib/free/input';
import type { FreeLlmsTxtErrorCode, FreeLlmsTxtStatus } from '@/lib/free/types';
import { translations, type Language } from '@/lib/i18n/ui';
import { FileOutput } from './FileOutput';

interface LlmsTxtGeneratorProps {
  lang: Language;
  siteKey: string;
  privacyHref?: string;
}

const POLL_MS = 1500;
const URL_ID = 'llms-url';
const EMAIL_ID = 'llms-email';

type Phase =
  | { kind: 'idle' }
  | { kind: 'verifying' }
  | { kind: 'running'; jobId: string; processed: number; total: number }
  | { kind: 'done'; content: string; mode: 'ai' | 'fallback' };

/**
 * Generador de llms.txt: URL, correo, casilla de consejos y Turnstile; después, el progreso del
 * rastreo y el archivo completo. El resultado solo vive en el servidor una hora.
 */
export function LlmsTxtGenerator({ lang, siteKey, privacyHref }: LlmsTxtGeneratorProps) {
  const all = translations[lang];
  const t = all.tools.llms;
  const analyzerErrors = all.home.freeTools.errors;
  const [url, setUrl] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' });
  // Envío a la espera del token: sale en cuanto Turnstile lo entregue
  const pending = useRef<{ url: string; email: string; consent: boolean } | null>(null);
  const consentAtSubmit = useRef(false);

  const formatDate = useCallback(
    (iso: string) => new Date(iso).toLocaleString(lang === 'es' ? 'es-MX' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }),
    [lang]
  );

  const errorText = (code: FreeLlmsTxtErrorCode, resetsAt?: string): string => {
    const date = resetsAt ? formatDate(resetsAt) : '';
    switch (code) {
      case 'LLMS_TXT_LIMIT':
        return fill(t.errors.LLMS_TXT_LIMIT, { date });
      case 'FORBIDDEN':
      case 'NOT_FOUND':
        return t.errors.EXPIRED;
      case 'INVALID_EMAIL':
        return t.errors.email;
      default:
        return fill(analyzerErrors[code], { date });
    }
  };

  const { containerRef, token, load, reset } = useTurnstile(siteKey, lang, {
    onToken: (value) => {
      const request = pending.current;
      if (request) void start(request, value);
    },
    onError: () => {
      if (!pending.current) return;
      pending.current = null;
      setError(errorText('TURNSTILE_FAILED'));
      setPhase({ kind: 'idle' });
    },
  });

  async function start(request: { url: string; email: string; consent: boolean }, turnstileToken: string) {
    pending.current = null;
    try {
      const res = await fetch('/api/free/llms-txt', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ url: request.url, email: request.email, lang, marketingConsent: request.consent, turnstileToken }),
      });
      const data = (await res.json().catch(() => null)) as { jobId?: string; code?: FreeLlmsTxtErrorCode; resetsAt?: string } | null;
      if (res.ok && data?.jobId) {
        consentAtSubmit.current = request.consent;
        setPhase({ kind: 'running', jobId: data.jobId, processed: 0, total: 0 });
        return;
      }
      const code = data?.code ?? 'SERVER_ERROR';
      if (code === 'LLMS_TXT_LIMIT') trackLimitReached('llms_txt');
      if (code === 'INVALID_EMAIL') setEmailError(t.errors.email);
      else if (code === 'INVALID_URL') setUrlError(analyzerErrors.INVALID_URL);
      else setError(errorText(code, data?.resetsAt));
      setPhase({ kind: 'idle' });
    } catch {
      setError(errorText('SERVER_ERROR'));
      setPhase({ kind: 'idle' });
    } finally {
      // El token es de un solo uso
      reset();
    }
  }

  const jobId = phase.kind === 'running' ? phase.jobId : null;
  useEffect(() => {
    if (!jobId) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const res = await fetch(`/api/free/llms-txt/${jobId}`, { cache: 'no-store' });
        const data = (await res.json().catch(() => null)) as (FreeLlmsTxtStatus & { code?: FreeLlmsTxtErrorCode }) | null;
        if (cancelled) return;
        if (!res.ok || !data) {
          setError(errorText(data?.code ?? 'SERVER_ERROR'));
          setPhase({ kind: 'idle' });
          return;
        }
        if (data.status === 'failed') {
          setError(errorText(data.error ?? 'CRAWL_FAILED'));
          setPhase({ kind: 'idle' });
          return;
        }
        if (data.status === 'completed' && data.result) {
          setPhase({ kind: 'done', content: data.result.content, mode: data.result.mode });
          trackEvent('llms_txt_generated', { mode: data.result.mode, marketing_consent: consentAtSubmit.current });
          return;
        }
        setPhase({ kind: 'running', jobId, processed: data.processed, total: data.total });
      } catch {
        // Un sondeo perdido no corta el trabajo: se reintenta
      }
      if (!cancelled) timer = setTimeout(poll, POLL_MS);
    };
    timer = setTimeout(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // errorText cambia en cada render; el sondeo solo depende del trabajo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (phase.kind === 'verifying' || phase.kind === 'running') return;
    setError(null);
    const site = parseSiteInput(url);
    const to = email.trim();
    const nextUrlError = site.ok ? null : analyzerErrors[site.error];
    const nextEmailError = isValidEmail(to) ? null : t.errors.email;
    setUrlError(nextUrlError);
    setEmailError(nextEmailError);
    if (!site.ok || nextEmailError) {
      document.getElementById(!site.ok ? URL_ID : EMAIL_ID)?.focus();
      return;
    }
    const request = { url: site.url, email: to, consent };
    setPhase({ kind: 'verifying' });
    if (token) {
      void start(request, token);
    } else {
      pending.current = request;
      load();
    }
  };

  const busy = phase.kind === 'verifying' || phase.kind === 'running';

  if (phase.kind === 'done') {
    return (
      <div className="space-y-4">
        {phase.mode === 'fallback' && (
          <div role="status" className="alert alert-warning text-sm">
            {t.fallback}
          </div>
        )}
        <FileOutput lang={lang} fileName={t.result} content={phase.content} />
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPhase({ kind: 'idle' })}>
          <RiRefreshLine className="size-4" aria-hidden="true" />
          {t.again}
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="space-y-4 rounded-box border border-base-300 bg-base-100 p-4 shadow-sm sm:p-8"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          id={URL_ID}
          type="url"
          inputMode="url"
          autoComplete="url"
          label={t.url}
          placeholder={t.urlPlaceholder}
          value={url}
          readOnly={busy}
          onFocus={load}
          onChange={(e) => {
            setUrl(e.target.value);
            setUrlError(null);
          }}
          error={urlError ?? undefined}
        />
        <FormField
          id={EMAIL_ID}
          type="email"
          inputMode="email"
          autoComplete="email"
          label={t.email}
          placeholder={t.emailPlaceholder}
          value={email}
          readOnly={busy}
          onFocus={load}
          onChange={(e) => {
            setEmail(e.target.value);
            setEmailError(null);
          }}
          error={emailError ?? undefined}
        />
      </div>
      <label className="flex items-start gap-3 text-sm text-base-content cursor-pointer">
        <input
          type="checkbox"
          className="checkbox checkbox-primary checkbox-sm mt-0.5"
          checked={consent}
          disabled={busy}
          onChange={(e) => setConsent(e.target.checked)}
        />
        <span>
          {all.home.freeTools.report.consent}
          {privacyHref && (
            <>
              {' '}
              <Link href={privacyHref} className="link link-primary" target="_blank" rel="noopener">
                {all.consent.privacy}
              </Link>
            </>
          )}
        </span>
      </label>
      <div ref={containerRef} />
      {error && (
        <div role="alert" className="alert alert-error text-sm">
          {error}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? <span className="loading loading-spinner loading-sm" aria-hidden="true" /> : <RiMagicLine className="size-5" aria-hidden="true" />}
          {phase.kind === 'verifying' ? t.submitting : t.submit}
        </button>
        {phase.kind === 'running' && (
          <p role="status" className="text-sm text-base-content/70">
            {phase.total === 0
              ? t.crawlingStart
              : phase.processed >= phase.total
                ? t.writing
                : fill(t.crawling, { processed: phase.processed, total: phase.total })}
          </p>
        )}
      </div>
      {phase.kind === 'running' && phase.total > 0 && (
        <progress className="progress progress-primary w-full" value={phase.processed} max={phase.total} />
      )}
    </form>
  );
}
