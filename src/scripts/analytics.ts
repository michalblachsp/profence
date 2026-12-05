import { formAttribution } from '../lib/form-attribution';
import { firstOutcome, measurementHostAllowed } from '../lib/conversion-outcomes';
import adsConfig from '../lib/google-ads.json';
import { CTAS, SECTIONS, FAQ_IDS, FEATURE_IDS, NAV_TARGETS, type EventName, type CtaId } from '../lib/analytics-config';
import { trackEvent, hasConsent, rememberCta, originatingCta, clearAttribution, destinationFor, updateAnalyticsDebug } from '../lib/analytics';
import { acquisitionLink } from '../lib/acquisition-link';

window.usterkaTrack = trackEvent;
window.usterkaFormAttribution = formAttribution;
formAttribution();
window.addEventListener('usterka:consent', () => formAttribution());
const impressions = new Map<Element, { event: EventName; params: Parameters<typeof trackEvent>[1] }>();
const viewed = new Set<string>();
const timers = new Map<Element, ReturnType<typeof setTimeout>>();
const ctaElements = new Map<Element, CtaId>();
let observer: IntersectionObserver | undefined;

for (const [id, config] of Object.entries(CTAS)) {
  document.querySelectorAll(config.selector).forEach(element => {
    ctaElements.set(element, id as CtaId);
    impressions.set(element, { event: `${id}_view` as EventName, params: {
      section_id: config.placement, element_id: id, placement: config.placement,
      cta_id: id as CtaId, cta_text: element.getAttribute("data-analytics-label") || config.text, cta_type: config.type, cta_location: config.placement,
      interaction_type: 'impression',
    } });
  });
}
if (location.pathname === '/') {
  for (const [id, selector] of Object.entries(SECTIONS)) {
    document.querySelectorAll(selector).forEach(element => impressions.set(element, {
      event: `${id}_section_view` as EventName,
      params: { section_id: id, element_id: id, placement: id, interaction_type: 'impression' },
    }));
  }
  for (const id of FEATURE_IDS) {
    document.querySelectorAll(`[data-analytics-feature="${id}"]`).forEach(element => impressions.set(element, {
      event: `feature_${id}_view`, params: { section_id: 'features', element_id: id, placement: 'features', interaction_type: 'impression' },
    }));
  }
}
function visibleEnough(element: Element) {
  if (document.visibilityState !== 'visible' || document.querySelector('dialog[open]') || element.closest('dialog:not([open]), [hidden]')) return false;
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  if (!rect.width || !rect.height || style.visibility === 'hidden' || style.display === 'none') return false;
  // Discount the sticky header; tall sections need half a viewport, not half their full height.
  const top = element.closest('header.usterka-header') ? 0 : (document.querySelector('header.usterka-header')?.getBoundingClientRect().bottom || 0);
  const height = Math.max(0, Math.min(rect.bottom, innerHeight) - Math.max(rect.top, top));
  const width = Math.max(0, Math.min(rect.right, innerWidth) - Math.max(rect.left, 0));
  return height >= Math.min(rect.height, innerHeight - top) * 0.5 && width >= Math.min(rect.width, innerWidth) * 0.5;
}
function cancel(element: Element) { const timer = timers.get(element); if (timer) clearTimeout(timer); timers.delete(element); }
function consider(element: Element) {
  const item = impressions.get(element)!;
  if (viewed.has(item.event) || !hasConsent() || !visibleEnough(element)) { cancel(element); return; }
  if (timers.has(element)) return;
  timers.set(element, setTimeout(() => {
    timers.delete(element);
    if (hasConsent() && visibleEnough(element) && !viewed.has(item.event) && trackEvent(item.event, item.params)) {
      viewed.add(item.event); observer?.unobserve(element);
    }
  }, 1000));
}
function refreshVisibility() { for (const element of impressions.keys()) consider(element); }
function decorateAcquisitionLink(element: HTMLAnchorElement) {
  // Preserve consented campaign context when the visitor navigated to pricing/contact.
  const source = new URL(location.href);
  const context = formAttribution();
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_content', 'utm_term']) {
    if (!source.searchParams.has(key) && typeof context?.[key] === 'string') source.searchParams.set(key, context[key]);
  }
  const href = acquisitionLink(element.href, source.href, ctaElements.get(element) || 'navigation_login', hasConsent());
  if (element.href !== href) element.href = href;
}
function syncAcquisitionLinks() {
  // Decorate before navigation, including middle-click, context menus and copied links.
  // Re-run on withdrawal so previously decorated links cannot retain attribution.
  document.querySelectorAll<HTMLAnchorElement>('a[href]').forEach(decorateAcquisitionLink);
}
function syncConsent() {
  syncAcquisitionLinks();
  updateAnalyticsDebug();
  observer?.disconnect(); for (const element of timers.keys()) cancel(element);
  if (!hasConsent()) { clearAttribution(); return; }
  observer = new IntersectionObserver(entries => entries.forEach(entry => consider(entry.target)), { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] });
  for (const element of impressions.keys()) observer.observe(element);
  refreshVisibility();
}
// IO handles most work; passive scroll checks enforce a continuous 1-second threshold for tall sections.
let scheduled = false;
const scheduleVisibility = () => { if (scheduled || !hasConsent()) return; scheduled = true; requestAnimationFrame(() => { scheduled = false; refreshVisibility(); }); };
window.addEventListener('scroll', scheduleVisibility, { passive: true });
window.addEventListener('resize', scheduleVisibility, { passive: true });
document.addEventListener('visibilitychange', refreshVisibility);
window.addEventListener('usterka:consent', syncConsent);
window.addEventListener('pageshow', syncConsent);
syncConsent();

function navigation(element: HTMLAnchorElement) {
  const place = element.closest('[data-mobile-navigation]') ? 'mobile' : element.closest('.usterka-header') ? 'header' : element.closest('.usterka-footer') ? 'footer' : undefined;
  if (!place) return;
  const target = Object.entries(NAV_TARGETS).find(([, href]) => href === element.getAttribute('href'))?.[0];
  if (!target) return;
  const id = place === 'footer' && target === 'subscription' ? 'pricing' : target;
  trackEvent(`nav_${place}_${id}_click` as EventName, { section_id: place, element_id: id, placement: place, interaction_type: 'navigation', destination: destinationFor(element.href) });
}
document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const element = event.target.closest('a, button');
  if (!element) return;
  const id = ctaElements.get(element);
  if (element instanceof HTMLAnchorElement) decorateAcquisitionLink(element);
  if (!hasConsent()) return;
  if (id) {
    trackEvent(`${id}_click`, { ...impressions.get(element)!.params, interaction_type: 'click',
      ...(element instanceof HTMLAnchorElement ? { destination: destinationFor(element.href) } : {}) });
    // Submit buttons do not overwrite the CTA that brought the visitor to the form.
    if (id !== 'contact_submit' && id !== 'demo_submit') rememberCta(id);
  } else if (element instanceof HTMLAnchorElement) navigation(element);
  else if (element.matches('.usterka-footer [data-cookie-settings]')) trackEvent('nav_footer_cookie_settings_click', {
    section_id: 'footer', element_id: 'cookie_settings', placement: 'footer', interaction_type: 'click',
  });
}, { capture: true });
document.addEventListener('auxclick', event => {
  if (!(event.target instanceof Element)) return;
  const element = event.target.closest('a');
  if (element instanceof HTMLAnchorElement) decorateAcquisitionLink(element);
}, { capture: true });

function watchToggle(element: HTMLDetailsElement, open: EventName, close: EventName, params: Parameters<typeof trackEvent>[1]) {
  let previous = element.open;
  element.addEventListener('toggle', () => {
    if (previous === element.open) return; previous = element.open;
    trackEvent(element.open ? open : close, { ...params, interaction_type: element.open ? 'open' : 'close' });
    scheduleVisibility();
  });
}
for (const id of FAQ_IDS) document.querySelectorAll<HTMLDetailsElement>(`[data-analytics-faq="${id}"]`).forEach(element => watchToggle(element, `faq_${id}_open`, `faq_${id}_close`, {
  section_id: 'faq', element_id: id, placement: 'faq', faq_id: id, faq_position: Number(element.dataset.faqPosition),
}));
document.querySelectorAll<HTMLDetailsElement>('[data-mobile-navigation]').forEach(element => watchToggle(element, 'mobile_menu_open', 'mobile_menu_close', { section_id: 'mobile', element_id: 'menu', placement: 'mobile' }));
document.querySelectorAll<HTMLDetailsElement>('[data-desktop-dropdown], .mobile-nav-group').forEach(element => {
  const place = element.matches('[data-desktop-dropdown]') ? 'header' : 'mobile';
  const label = element.querySelector('summary')?.textContent?.trim();
  const id = label === 'Rozwiązania' ? 'solutions' : label === 'Cennik' ? 'pricing' : undefined;
  if (id) watchToggle(element, `nav_${place}_${id}_open`, `nav_${place}_${id}_close`, { section_id: place, element_id: id, placement: place });
});
// Form code signals outcomes after API acknowledgement. Payload is bounded and contains no field values.
const demoLabel = /^[A-Za-z0-9_-]+$/.test(adsConfig.demoLabel) && adsConfig.demoLabel !== 'YvBdCLuKoLIdEI779fJB' ? adsConfig.demoLabel : '';
window.addEventListener('usterka:form', ((event: CustomEvent) => {
  const name = event.detail?.name as EventName;
  if (!['contact_success', 'contact_error', 'demo_booking_success', 'demo_booking_pending', 'demo_booking_error', 'demo_slot_select', 'contact_form_start', 'demo_form_start'].includes(name)) return;
  const isSuccess = name === 'contact_success' || name === 'demo_booking_success';
  // Mark the outcome even if consent is absent: a later grant must not replay it.
  if (isSuccess && (!measurementHostAllowed(location.origin) || !firstOutcome(name, event.detail?.submissionId))) return;
  if (isSuccess && window.usterkaConsent?.state().adsMeasurement && typeof window.gtag === 'function') {
    const label = name === 'contact_success' ? 'YvBdCLuKoLIdEI779fJB' : demoLabel;
    if (label) window.gtag('event', 'conversion', {
      send_to: `${adsConfig.tagId}/${label}`, transport_type: 'beacon',
      ...(name === 'contact_success' ? { value: 1.0, currency: 'PLN' } : {}),
    });
  }
  const error = ['network', 'captcha', 'conflict', 'validation', 'server'].includes(event.detail?.code) ? event.detail.code : undefined;
  const form = name.startsWith('contact') ? 'contact_form' : 'demo_form';
  const params = { section_id: form, element_id: form, placement: form,
    interaction_type: name.endsWith('success') ? 'conversion' : name.endsWith('error') ? 'error' : 'interaction',
    ...(error ? { error_code: error } : {}), originating_cta: originatingCta() };
  if (trackEvent(name, params) && isSuccess) {
    // One canonical acquisition event; legacy events stay diagnostic only.
    trackEvent('generate_lead', { ...params, lead_type: name === 'contact_success' ? 'contact' : 'demo' });
  }
}) as EventListener);
