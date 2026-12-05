import { siteConfig } from "../lib/seo";
import { seoEnvironment } from "../lib/seo-config";

export function GET() {
  // Allow fetching staging pages so crawlers can see their noindex directives.
  const body = seoEnvironment.indexable
    ? `User-agent: *
Allow: /

Sitemap: ${siteConfig.siteUrl}/sitemap.xml
`
    : `User-agent: *
Allow: /
# Staging: every HTML page carries noindex; sitemap is empty.
`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
