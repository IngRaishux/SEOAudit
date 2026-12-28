'use client';

import { useRef, useState, type FormEvent } from 'react';
import { RiMailSendLine } from '@remixicon/react';
import { FormField } from '@/components/auth/FormField';
import { useTurnstile } from '@/components/landing/useTurnstile';
import { trackEvent } from '@/lib/analytics/gtag';
import { CONTACT_ADDRESS } from '@/lib/contact/config';
import {
  MESSAGE_MAX,
  parseContactInput,
  type ContactErrorCode,
  type ContactField,
  type ContactInput,
} from '@/lib/contact/input';
import type { Language, translations } from '@/lib/i18n/ui';

interface ContactFormProps {
  texts: (typeof translations)[Language]['contactForm'];
  lang: Language;
  siteKey: string;
}

type SendError = Exclude<ContactErrorCode, 'INVALID'>;
type Status = { kind: 'idle' | 'sending' | 'sent' } | { kind: 'error'; code: SendError };

const EMPTY: ContactInput = { name: '', email: '', message: '' };
const fieldId = (field: ContactField) => `contact-${field}`;

export function ContactForm({ texts, lang, siteKey }: ContactFormProps) {
  const [values, setValues] = useState<ContactInput>(EMPTY);
  const [website, setWebsite] = useState('');
  const [invalid, setInvalid] = useState<ContactField[]>([]);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  // Envío a la espera del token: sale en cuanto Turnstile lo entregue
  const waiting = useRef(false);

  const { containerRef, token, load, reset } = useTurnstile(siteKey, lang, {
    onToken: (value) => {
      if (waiting.current) void send(value);
    },
    onError: () => {
      if (!waiting.current) return;
      waiting.current = false;
      setStatus({ kind: 'error', code: 'FORBIDDEN' });
    },
  });

  const sending = status.kind === 'sending';

  const showInvalid = (fields: ContactField[]) => {
    setInvalid(fields);
    setStatus({ kind: 'idle' });
    document.getElementById(fieldId(fields[0]))?.focus();
  };

  async function send(value: string) {
    waiting.current = false;
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...values, website, lang, token: value }),
      });
      if (res.ok) {
        // El campo trampa también recibe un 200, pero no se envió nada
        if (!website) trackEvent('contact_submitted', {});
        setValues(EMPTY);
        setStatus({ kind: 'sent' });
        return;
      }
      const data = (await res.json().catch(() => null)) as { code?: ContactErrorCode; fields?: ContactField[] } | null;
      if (data?.code === 'INVALID' && data.fields?.length) showInvalid(data.fields);
      else setStatus({ kind: 'error', code: data?.code && data.code !== 'INVALID' ? data.code : 'MAIL_FAILED' });
    } catch {
      setStatus({ kind: 'error', code: 'MAIL_FAILED' });
    } finally {
      // El token es de un solo uso
      reset();
    }
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (sending) return;
    const parsed = parseContactInput(values);
    if (parsed.status === 'invalid') {
      showInvalid(parsed.fields);
      return;
    }
    setInvalid([]);
    setStatus({ kind: 'sending' });
    if (token) {
      void send(token);
    } else {
      waiting.current = true;
      load();
    }
  };

  // Los campos quedan en solo lectura mientras se envía: deshabilitarlos quitaría el foco
  const fieldProps = (field: ContactField) => ({
    id: fieldId(field),
    name: field,
    value: values[field],
    readOnly: sending,
    onFocus: load,
    onChange: (event: { target: { value: string } }) => {
      setValues((prev) => ({ ...prev, [field]: event.target.value }));
      setInvalid((prev) => prev.filter((item) => item !== field));
      if (status.kind === 'sent') setStatus({ kind: 'idle' });
    },
  });
  const messageInvalid = invalid.includes('message');
  const messageLength = values.message.trim().length;

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      aria-label={texts.title}
      className="relative my-8 space-y-4 rounded-box border border-base-300 bg-base-100 p-4 shadow-sm sm:p-8"
    >
      <FormField
        {...fieldProps('name')}
        type="text"
        autoComplete="name"
        label={texts.name}
        error={invalid.includes('name') ? texts.fieldErrors.name : undefined}
      />
      <FormField
        {...fieldProps('email')}
        type="email"
        inputMode="email"
        autoComplete="email"
        label={texts.email}
        error={invalid.includes('email') ? texts.fieldErrors.email : undefined}
      />
      <div className="form-control w-full">
        <div className="label pb-1">
          <label htmlFor={fieldId('message')} className="label-text font-medium">
            {texts.message}
          </label>
          <span
            id="contact-message-count"
            className={`label-text-alt ${messageLength > MESSAGE_MAX ? 'text-error' : 'text-base-content/60'}`}
          >
            {messageLength}/{MESSAGE_MAX}
          </span>
        </div>
        <textarea
          {...fieldProps('message')}
          rows={6}
          aria-invalid={messageInvalid ? true : undefined}
          aria-describedby={messageInvalid ? 'contact-message-error contact-message-count' : 'contact-message-count'}
          className={`textarea textarea-bordered w-full text-base ${messageInvalid ? 'textarea-error' : ''}`}
        />
        {messageInvalid && (
          <div className="label pt-1 pb-0">
            <span id="contact-message-error" className="label-text-alt text-error">
              {texts.fieldErrors.message}
            </span>
          </div>
        )}
      </div>

      {/* Campo trampa: fuera de pantalla, una persona nunca lo ve ni llega a él con el teclado */}
      <div aria-hidden="true" className="absolute left-0 top-0 size-px overflow-hidden opacity-0">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      {/* Contenedor del reto anti-bots: solo se ve si Cloudflare pide interacción */}
      <div ref={containerRef} />

      <div role="status">
        {status.kind === 'sent' && <p className="alert alert-success text-sm">{texts.sent}</p>}
        {status.kind === 'error' && (
          <p className="alert alert-error block text-sm">
            {texts.errors[status.code]}{' '}
            <a href={`mailto:${CONTACT_ADDRESS}`} className="link font-semibold">
              {CONTACT_ADDRESS}
            </a>
          </p>
        )}
      </div>

      <button type="submit" className="btn btn-primary" aria-disabled={sending}>
        {sending ? (
          <span className="loading loading-spinner loading-sm" aria-hidden="true" />
        ) : (
          <RiMailSendLine className="size-4" aria-hidden="true" />
        )}
        {sending ? texts.submitting : texts.submit}
      </button>
    </form>
  );
}
