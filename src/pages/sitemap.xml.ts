import { absoluteUrl } from "../lib/seo";
import { seoRoutes } from "../lib/seo-routes";
import { seoEnvironment } from "../lib/seo-config";

export function GET() {
  const urls = (seoEnvironment.indexable ? seoRoutes : [])
    .map(
      (route) => `<url>
  <loc>${absoluteUrl(route.path)}</loc>
  <changefreq>${route.changefreq}</changefreq>
  <priority>${route.priority}</priority>
</url>`,
    )
    .join("\n");

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
