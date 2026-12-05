import { analyticsUrl } from './analytics-url';

// This carries campaign context only. The app requests and records its own consent.
export function acquisitionLink(value: string, source: string, cta: string, statistics: boolean) {
  const destination = new URL(value);
  if (destination.origin !== 'https://app2.usterka.net' || !['/register', '/login'].includes(destination.pathname)) return value;
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_content', 'utm_term', 'originating_cta']) destination.searchParams.delete(key);
  if (!statistics) return destination.href;
  const campaign = new URL(analyticsUrl(source, true));
  campaign.searchParams.forEach((item, key) => destination.searchParams.set(key, item));
  if (/^[a-zA-Z][a-zA-Z0-9_-]{0,79}$/.test(cta)) destination.searchParams.set('originating_cta', cta);
  return destination.href;
}
