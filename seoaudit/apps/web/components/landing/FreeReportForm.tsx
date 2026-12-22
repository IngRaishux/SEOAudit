'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { RiMailSendLine } from '@remixicon/react';
import { FormField } from '@/components/auth/FormField';
import { trackEvent } from '@/lib/analytics/gtag';
import { isValidEmail } from '@/lib/free/email';
import type { FreeReportErrorCode } from '@/lib/free/types';
import type { Language } from '@/lib/i18n/ui';
import { fill } from './fill';
import type { HomeTexts } from './types';

interface FreeReportFormProps {
  texts: HomeTexts['freeTools']['report'];
  lang: Language;
  jobId: string;
  formatDate: (iso: string) => string;
  onCancel: () => void;
}

const EMAIL_ID = 'free-report-email';

/** Pide el correo y envía el reporte PDF del análisis. El servidor lo arma: aquí solo va el jobId. */
export function FreeReportForm({ texts, lang, jobId, formatDate, onCancel }: FreeReportFormProps) {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  useEffect(() => {
    document.getElementById(EMAIL_ID)?.focus();
  }, []);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (sending) return;
    setError(null);
    const to = email.trim();
    if (!isValidEmail(to)) {
      setEmailError(texts.errors.INVALID_EMAIL);
      document.getElementById(EMAIL_ID)?.focus();
      return;
    }
    setEmailError(null);
    setSending(true);
    try {
      const res = await fetch('/api/free/report', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jobId, email: to, lang, marketingConsent: consent }),
      });
      if (res.ok) {
        trackEvent('free_report_requested', { marketing_consent: consent });
        setSentTo(to);
        return;
      }
      const data = (await res.json().catch(() => null)) as { code?: FreeReportErrorCode; resetsAt?: string } | null;
      const code = data?.code ?? 'SERVER_ERROR';
      if (code === 'INVALID_EMAIL') setEmailError(texts.errors.INVALID_EMAIL);
      else setError(fill(texts.errors[code], { date: data?.resetsAt ? formatDate(data.resetsAt) : '' }));
    } catch {
      setError(texts.errors.SERVER_ERROR);
    } finally {
      setSending(false);
    }
  };

  return (
    <section aria-label={texts.title} className="rounded-box border border-base-300 bg-base-200/50 p-4">
      <div aria-live="polite">
        {sentTo && <p className="alert alert-success text-sm [overflow-wrap:anywhere]">{fill(texts.sent, { email: sentTo })}</p>}
      </div>
      {!sentTo && (
        <form noValidate onSubmit={onSubmit} className="space-y-3">
          <div>
            <h5 className="font-semibold text-base-content">{texts.title}</h5>
            <p className="text-sm text-base-content/70">{texts.desc}</p>
          </div>
          <FormField
            id={EMAIL_ID}
            type="email"
            inputMode="email"
            autoComplete="email"
            label={texts.emailLabel}
            placeholder={texts.emailPlaceholder}
            value={email}
            disabled={sending}
            onChange={(event) => {
              setEmail(event.target.value);
              if (emailError) setEmailError(null);
            }}
            error={emailError ?? undefined}
          />
          <label className="flex items-start gap-3 text-sm text-base-content cursor-pointer">
            <input
              type="checkbox"
              className="checkbox checkbox-primary checkbox-sm mt-0.5"
              checked={consent}
              disabled={sending}
              onChange={(event) => setConsent(event.target.checked)}
            />
            <span>{texts.consent}</span>
          </label>
          {error && (
            <div role="alert" className="alert alert-error text-sm">
              {error}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="submit" className="btn btn-primary btn-sm" disabled={sending}>
              {sending ? (
                <span className="loading loading-spinner loading-sm" aria-hidden="true" />
              ) : (
                <RiMailSendLine className="size-4" aria-hidden="true" />
              )}
              {sending ? texts.submitting : texts.submit}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" disabled={sending} onClick={onCancel}>
              {texts.cancel}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
