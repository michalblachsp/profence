import { seoEnvironment } from '../lib/seo-config';
import { seoRoutes } from '../lib/seo-routes';
import { canonicalUrl } from '../lib/site-config.mjs';
const xmlEscape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
export function GET() {
  const entries = seoEnvironment.indexable ? seoRoutes : [];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.map(route => `  <url><loc>${xmlEscape(canonicalUrl(route.path, seoEnvironment.siteUrl))}</loc><lastmod>${route.lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
