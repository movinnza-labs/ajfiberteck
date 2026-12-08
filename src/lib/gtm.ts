// Small helper to send events to Google Tag Manager (GTM-KZRTRD5S).
// Never pass name, email, phone, subject or message text in params.

declare global {
  interface Window {
    dataLayer: Record<string, unknown>[];
  }
}

type GtmParams = Record<string, string | number | undefined>;

// All keys we use. Each push resets them, so old values never carry over.
const ALL_KEYS = [
  'form_type',
  'service',
  'cta_location',
  'cta_text',
  'source_path',
  'error_type',
  'error_reason',
  'page_referrer',
];

// Service = the product page the visitor is on.
export function getService(path: string): string {
  const p = path.toLowerCase();
  if (p.startsWith('/thermal-acoustic-insulation')) return 'thermal_acoustic_insulation';
  if (p.startsWith('/sinteredtooling')) return 'sintered_tooling';
  if (p.startsWith('/medical-implant')) return 'medical_implant';
  return 'general';
}

export function pushEvent(event: string, params: GtmParams = {}) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  const path = window.location.pathname;
  const empty = Object.fromEntries(ALL_KEYS.map((k) => [k, undefined]));
  window.dataLayer.push({
    ...empty,
    source_path: path,
    service: getService(path),
    ...params,
    event,
  });
}

export type CtaLocation = 'nav' | 'hero' | 'mid_page' | 'end_of_page' | 'footer';

export function pushCtaClick(location: CtaLocation, text: string) {
  pushEvent('cta_click', { cta_location: location, cta_text: text });
}
