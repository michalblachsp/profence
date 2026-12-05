import { seoEnvironment } from '../lib/seo-config';
export function GET() {
  // Crawlers must fetch preview/404 HTML to see noindex. Assets remain crawlable.
  const body = `User-agent: *\nAllow: /\n${seoEnvironment.indexable ? `\nSitemap: ${seoEnvironment.siteUrl}/sitemap.xml\n` : '\n# Preview: HTML pages carry noindex.\n'}`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
