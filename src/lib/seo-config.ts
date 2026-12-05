import { resolveSeoEnvironment } from './site-config.mjs';
export const seoEnvironment = resolveSeoEnvironment({
  SEO_ENV: import.meta.env.SEO_ENV,
  SEO_SITE_URL: import.meta.env.SEO_SITE_URL,
  DEV: import.meta.env.DEV,
});
export interface SeoMetadata {
  lang?: 'pl';
  title?: string;
  description?: string;
  ogImage?: string;
  ogImageAlt?: string;
  ogType?: 'website' | 'article';
  noindex?: boolean;
  pageType?: 'WebPage' | 'ContactPage' | 'CollectionPage' | 'ProfilePage';
  structuredData?: Record<string, unknown>[];
}
