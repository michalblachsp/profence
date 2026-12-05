// Campaign fields have distinct formats; never forward arbitrary query parameters.
export function validCampaignValue(key: string, value: string) {
  if (key === 'utm_id') return /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/.test(value);
  if (key === 'utm_term') return /^[\p{L}][\p{L}\p{N}_ -]{0,159}$/u.test(value) && !/\d{7}/.test(value);
  return /^[a-zA-Z][a-zA-Z0-9_-]{0,79}$/.test(value);
}
export function analyticsUrl(value: string, campaigns = false, adsMeasurement = false) {
  try {
    const source = new URL(value);
    const clean = new URL(source.origin + source.pathname);
    if (campaigns) for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_content', 'utm_term']) {
      const value = source.searchParams.get(key);
      if (value && validCampaignValue(key, value)) clean.searchParams.set(key, value);
    }
    // Click IDs are used only in Google's page_location after confirmed ads consent.
    // Never persist them ourselves or decorate outbound application links with them.
    if (adsMeasurement) for (const key of ['gclid', 'gbraid', 'wbraid']) {
      const value = source.searchParams.get(key);
      if (value && /^[a-zA-Z0-9_-]{1,256}$/.test(value)) clean.searchParams.set(key, value);
    }
    return clean.href;
  } catch { return ''; }
}
