/** Production indexing is opt-in after custom-domain verification. */
export function resolveSeoEnvironment(
  env: Record<string, string | boolean | undefined>,
) {
  const production = env.SEO_ENV === "production";
  const origin = new URL(
    String(env.SEO_SITE_URL || "https://www.usterka.net"),
  );
  if (
    origin.protocol !== "https:" ||
    origin.pathname !== "/" ||
    origin.search ||
    origin.hash ||
    origin.username ||
    origin.password
  ) {
    throw new Error("SEO_SITE_URL must be an HTTPS origin");
  }
  if (
    production &&
    (origin.origin !== "https://www.usterka.net" ||
      String(env.SEO_DOMAIN_CONFIRMED) !== "true")
  ) {
    throw new Error(
      "Production SEO requires verified https://www.usterka.net and SEO_DOMAIN_CONFIRMED=true",
    );
  }
  return { siteUrl: origin.origin, indexable: production };
}

export const seoEnvironment = resolveSeoEnvironment(import.meta.env);
export const homeSeo = {
  title: "Usterka.net – Program do zgłoszeń i system CMMS",
  description:
    "Usterka.net to system CMMS do obsługi zgłoszeń, zleceń serwisowych, urządzeń i przeglądów. Usprawnij utrzymanie ruchu i pracę techników.",
  ogTitle: "Usterka.net – System CMMS i obsługa zgłoszeń",
  ogDescription:
    "Zarządzaj zgłoszeniami, serwisem, urządzeniami i przeglądami w jednym systemie.",
  twitterTitle: "Usterka.net – System CMMS",
  twitterDescription:
    "Zgłoszenia, zlecenia serwisowe, urządzenia i przeglądy w jednym miejscu.",
  ogImage: "/og/usterka-home.jpg",
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageType: "image/jpeg",
  ogImageAlt: "Usterka.net – system CMMS do zarządzania serwisem",
} as const;

export interface SeoMetadata {
  lang?: "en" | "pl";
  title?: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  ogImage?: string;
  ogImageWidth?: number;
  ogImageHeight?: number;
  ogImageType?: string;
  ogImageAlt?: string;
  ogType?: "website" | "article";
  noindex?: boolean;
}
