/** Canonical production origin confirmed by the site owner. */
export const productionOrigin = 'https://profence.pro';

export function resolveSeoEnvironment(env = {}) {
  const mode = env.SEO_ENV || (env.DEV ? 'preview' : 'production');
  if (!['production', 'preview'].includes(mode)) throw new Error('SEO_ENV must be production or preview');
  const url = new URL(String(env.SEO_SITE_URL || productionOrigin));
  if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || url.username || url.password) {
    throw new Error('SEO_SITE_URL must be an HTTPS origin without a path, query or credentials');
  }
  if (mode === 'production' && url.origin !== productionOrigin) {
    throw new Error(`Production canonical origin must be ${productionOrigin}`);
  }
  return { siteUrl: url.origin, indexable: mode === 'production', mode };
}

export function canonicalUrl(path, origin = productionOrigin) {
  const url = new URL(path, origin);
  if (url.origin !== origin) throw new Error('Canonical path must be internal');
  let pathname = url.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  pathname = pathname.replace(/\/+$/, '') || '/';
  return new URL(pathname, origin).href;
}

export function robotsValue(indexable) {
  return indexable ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' : 'noindex, follow';
}

export function serializeJsonLd(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}
