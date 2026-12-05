import { measurementHostAllowed } from './conversion-outcomes';
import { CTAS, EVENT_NAMES, HOME_SECTION_LINKS, type EventName, type CtaId } from './analytics-config';
export type AnalyticsParams = {
  page_type?: string; section_id?: string; element_id?: string; placement?: string;
  device_layout?: 'mobile' | 'desktop'; destination?: string; interaction_type?: string;
  cta_id?: CtaId; cta_text?: string; cta_type?: string; cta_location?: string;
  faq_id?: string; faq_position?: number; error_code?: string; originating_cta?: CtaId;
  lead_type?: 'contact' | 'demo';
};
declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
    usterkaConsent?: { state: () => { statistics: boolean; marketing: boolean; adsMeasurement?: boolean; personalization?: boolean }; open: () => void };
    usterkaTrack?: typeof trackEvent;
    usterkaFormAttribution?: () => Record<string, string> | undefined;
  }
}
// Direct Google tag is currently installed. Plain objects also support a later GTM migration.
// Switch this to 'gtm' before enabling a GTM GA4 event tag; never enable both transports.
export const ANALYTICS_TRANSPORT: 'gtag' | 'gtm' = 'gtag';
export const allowedEvents = new Set<string>(EVENT_NAMES);
const attributeKey = 'usterka.analytics.last-cta';
export const hasConsent = () => window.usterkaConsent?.state().statistics === true;
export const pageType = () => location.pathname === '/' ? 'homepage'
  : location.pathname === '/dla-firm-serwisowych' ? 'service_landing'
  : location.pathname === '/kontakt' ? 'contact'
  : location.pathname.startsWith('/cennik/') ? 'pricing'
  : location.pathname.startsWith('/wdrozenia/') ? 'case_study'
  : location.pathname === '/wdrozenia' ? 'cases'
  : location.pathname.startsWith('/blog/') ? 'article'
  : location.pathname === '/blog' ? 'blog'
  : location.pathname.startsWith('/rozwiazania/') ? 'enterprise' : 'other';
export const deviceLayout = () => matchMedia('(min-width: 1280px)').matches ? 'desktop' : 'mobile';
export function destinationFor(value: string) {
  try {
    const url = new URL(value, location.origin);
    if (!['http:', 'https:'].includes(url.protocol)) return undefined;
    // No query strings, hashes, email/telephone links or form fields.
    return url.origin + url.pathname;
  } catch { return undefined; }
}
export function rememberCta(id: CtaId) {
  if (!hasConsent()) return;
  try { sessionStorage.setItem(attributeKey, JSON.stringify({ id, at: Date.now() })); } catch { /* blocked storage */ }
}
export function originatingCta(): CtaId | undefined {
  if (!hasConsent()) return;
  try {
    const item = JSON.parse(sessionStorage.getItem(attributeKey) || 'null');
    if (item && item.id in CTAS && typeof item.at === 'number' && item.at <= Date.now() && Date.now() - item.at < 1800000) return item.id;
  } catch { /* no attribution */ }
}
export function clearAttribution() { try { sessionStorage.removeItem(attributeKey); } catch { /* blocked storage */ } }
export function updateAnalyticsDebug() {
  if (new URLSearchParams(location.search).get('analytics_debug') !== '1') return;
  let node = document.getElementById('usterka-analytics-debug');
  if (!node) { node = document.createElement('script'); node.id = 'usterka-analytics-debug'; node.setAttribute('type', 'application/json'); document.body.append(node); }
  const data = window.dataLayer || [];
  node.textContent = JSON.stringify({ consent: hasConsent(), consentCommands: data.filter((item: any) => item?.[0] === 'consent').map((item: any) => ({ command: item[1], values: item[2] })), events: data.filter((item: any) => item?.event && allowedEvents.has(item.event)),
    commands: data.filter((item: any) => item?.[0] === 'event' && allowedEvents.has(item[1])).map((item: any) => ({ name: item[1], params: item[2] })) });
}
export function trackEvent(name: EventName, params: AnalyticsParams = {}): boolean {
  if (!measurementHostAllowed(location.origin) || !allowedEvents.has(name) || !hasConsent()) return false;
  const accepted: AnalyticsParams = {};
  const keys = ['section_id', 'element_id', 'placement', 'destination', 'interaction_type', 'cta_id', 'cta_text', 'cta_type', 'cta_location', 'faq_id', 'faq_position', 'error_code', 'originating_cta'] as const;
  for (const key of keys) {
    const value = params[key];
    if (typeof value === 'string' && value.length <= 100) (accepted as Record<string, unknown>)[key] = value;
    else if (key === 'faq_position' && typeof value === 'number' && value >= 1 && value <= 8) accepted.faq_position = value;
  }
  if (params.lead_type === 'contact' || params.lead_type === 'demo') accepted.lead_type = params.lead_type;
  const payload = { page_type: pageType(), device_layout: deviceLayout(), ...accepted };
  window.dataLayer = window.dataLayer || [];
  // One business object for GTM, one direct command for the installed gtag runtime.
  window.dataLayer.push({ event: name, ...Object.fromEntries(keys.map(key => [key, null])), ...payload });
  if (ANALYTICS_TRANSPORT === 'gtag') window.gtag('event', name, { ...payload, transport_type: 'beacon',
    ...(new URLSearchParams(location.search).get('analytics_debug') === '1' ? { debug_mode: true } : {}) });
  updateAnalyticsDebug();
  return true;
}

/** Section navigation is engagement, never acquisition CTA attribution. */
export function trackHomeSectionNavigation(id: string): boolean {
  if (location.pathname !== '/') return false;
  const link = HOME_SECTION_LINKS.find(item => item.id === id);
  if (!link) return false;
  return trackEvent(link.event, {
    section_id: link.target, element_id: link.id, placement: 'home_section_nav',
    interaction_type: 'navigation', destination: location.origin + '/',
  });
}
