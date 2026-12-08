'use client';

import { useRef, useState } from 'react';
import { CONTACT_PAGE } from '@/data/content';
import { pushEvent } from '@/lib/gtm';

const fieldClass =
  'w-full rounded-xl border border-navy-100 bg-white px-4 py-3.5 text-sm text-ink placeholder:text-muted transition-colors duration-200 focus:border-brand-600 focus:outline-none';

/**
 * Contact form. Field labels, placeholders and the submit label are taken
 * from the existing Metform form.
 *
 * The original posts to a WordPress endpoint that does not exist here, so
 * this submits via a mailto: fallback rather than silently dropping the
 * message. Wire `action` to a real endpoint when one is available.
 *
 * GTM: form_start and form_field_error are pushed here. lead_submit and
 * lead_submit_error must only be pushed once a server confirms the send, so
 * they are NOT pushed for the mailto fallback (opening the email app does not
 * mean the enquiry was sent). Add them when a real endpoint replaces mailto.
 * Never push name, email, phone, subject or message text.
 */
export default function ContactForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const started = useRef(false);

  // form_start: once, on the first click or typing in the form.
  function onFirstFocus() {
    if (started.current) return;
    started.current = true;
    pushEvent('form_start', { form_type: 'contact' });
  }

  function fail(errorType: string, text: string, field: string, form: HTMLFormElement) {
    pushEvent('form_field_error', { form_type: 'contact', error_type: errorType });
    setSent(false);
    setError(text);
    form.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? '').trim();

    // Only short error codes go to GTM, never what was typed.
    if (!get('name')) return fail('missing_name', 'Please enter your name.', 'name', form);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get('email')))
      return fail('invalid_email', 'Please enter a valid email address.', 'email', form);
    if (!get('message'))
      return fail('missing_message', 'Please enter your message.', 'message', form);
    setError('');

    const subject = get('subject') || `Website enquiry from ${get('name')}`;
    const body = [
      `Name: ${get('name')}`,
      `Email: ${get('email')}`,
      `Phone: ${get('phone')}`,
      '',
      get('message'),
    ].join('\n');

    window.location.href = `mailto:info@ajfibertek.co.in?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <form onSubmit={onSubmit} onFocusCapture={onFirstFocus} noValidate className="space-y-5">
      {CONTACT_PAGE.form.fields.map((field) => {
        const id = `contact-${field.name}`;
        return (
          <div key={field.name}>
            {/* Visible label for accessibility; the original relies on
                placeholders alone, which screen readers cannot rely on. */}
            <label
              htmlFor={id}
              className="mb-2 block font-display text-xs font-semibold uppercase tracking-[0.12em] text-navy-800"
            >
              {field.label}
              {field.required && (
                <span className="text-brand-600" aria-hidden="true">
                  {' '}
                  *
                </span>
              )}
            </label>

            {field.type === 'textarea' ? (
              <textarea
                id={id}
                name={field.name}
                rows={5}
                required={field.required}
                placeholder={field.placeholder}
                className={`${fieldClass} resize-y`}
              />
            ) : (
              <input
                id={id}
                name={field.name}
                type={field.type}
                required={field.required}
                placeholder={field.placeholder}
                autoComplete={
                  field.name === 'name'
                    ? 'name'
                    : field.name === 'email'
                      ? 'email'
                      : field.name === 'phone'
                        ? 'tel'
                        : 'off'
                }
                className={fieldClass}
              />
            )}
          </div>
        );
      })}

      <button
        type="submit"
        className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-8 py-4 font-display text-sm font-semibold tracking-wide text-white shadow-[0_10px_30px_-12px_rgba(221,0,5,0.7)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-700 sm:w-auto"
      >
        {CONTACT_PAGE.form.submitLabel}
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 13 13 3M6 3h7v7" />
        </svg>
      </button>

      <p
        aria-live="polite"
        className={`min-h-[1.25rem] text-sm ${error ? 'text-brand-700' : 'text-muted'}`}
      >
        {error || (sent ? 'Opening your email app…' : '')}
      </p>
    </form>
  );
}
