import { originatingCta } from './analytics';
const key = 'usterka.form.attribution';
const fields = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_content', 'utm_term'];
export function formAttribution() {
  const consent = window.usterkaConsent?.state();
  if (!consent?.statistics) { try { sessionStorage.removeItem(key); } catch {} return undefined; }
  try {
    const decision = JSON.parse(localStorage.getItem('usterka.consent.v1') || 'null');
    const receipt = decision?.status === 'confirmed' ? decision : decision?.confirmed;
    if (!receipt?.eventId) return undefined;
    let context = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (!context || context.expiresAt <= Date.now()) {
      const url = new URL(location.href);
      const campaign: Record<string, string> = {};
      for (const field of fields) {
        const value = url.searchParams.get(field);
        if (value && /^[\p{L}\p{N}_ .:/-]{1,160}$/u.test(value)) campaign[field] = value;
      }
      context = { ...campaign, landing_page: location.origin + location.pathname,
        ...(document.referrer ? { referrer: new URL(document.referrer).origin } : {}), expiresAt: Date.now() + 1800000 };
      sessionStorage.setItem(key, JSON.stringify(context));
    }
    const { expiresAt, ...values } = context;
    return { receiptId: receipt.eventId, ...values, ...(originatingCta() ? { originating_cta: originatingCta() } : {}) };
  } catch { return undefined; }
}
