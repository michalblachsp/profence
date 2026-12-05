import { seoEnvironment, homeSeo } from "./seo-config";
export const siteConfig = {
  name: "Usterka.net",
  legalName: "Software Partner sp. z o.o.",
  siteUrl: seoEnvironment.siteUrl,
  defaultTitle: homeSeo.title,
  defaultDescription: homeSeo.description,
  defaultOgImage: homeSeo.ogImage,
  defaultOgImageType: homeSeo.ogImageType,
  defaultOgImageWidth: homeSeo.ogImageWidth,
  defaultOgImageHeight: homeSeo.ogImageHeight,
  email: "usterka@sppro.io",
  sameAs: [], // Omitted until independently verified as provider-owned profiles.
  keywords: [
    "obsługa usterek",
    "zgłoszenia serwisowe",
    "zlecenia serwisowe",
    "system CMMS",
    "planowanie przeglądów",
    "utrzymanie ruchu",
    "zarządzanie obiektami",
    "dokumentacja serwisowa",
  ],
} as const;

export type BreadcrumbItem = {
  name: string;
  path: string;
};

export type FAQItem = {
  question: string;
  answer: string;
};

export function absoluteUrl(path = "/") {
  return new URL(path, siteConfig.siteUrl).toString();
}

export function normalizeCanonical(pathname: string) {
  const normalizedPath =
    pathname !== "/" && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname || "/";

  return absoluteUrl(normalizedPath);
}

export function stripHtml(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/p>/gi, " ")
    .replace(/<li>/gi, "- ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absoluteUrl("/#organization"),
    name: siteConfig.legalName,
    legalName: siteConfig.legalName,
    url: siteConfig.siteUrl,
    logo: absoluteUrl("/brand/usterka-net.svg"),
    email: siteConfig.email,
    knowsAbout: [...siteConfig.keywords],
    address: [
      {
        "@type": "PostalAddress",
        addressLocality: "Wrocław",
        addressCountry: "PL",
      },
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      email: siteConfig.email,
      availableLanguage: ["pl"],
    },
  };
}

export function buildWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: siteConfig.name,
    url: siteConfig.siteUrl,
    description: siteConfig.defaultDescription,
    inLanguage: "pl-PL",
    publisher: { "@id": absoluteUrl("/#organization") },
    keywords: [...siteConfig.keywords],
  };
}

export function buildServiceSchema(input: {
  name: string;
  description: string;
  path: string;
  serviceType: string;
  areaServed?: string[];
  audience?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: input.name,
    serviceType: input.serviceType,
    description: input.description,
    url: absoluteUrl(input.path),
    provider: { "@id": absoluteUrl("/#organization") },
    areaServed: (input.areaServed ?? []).map((area) => ({
      "@type": "Place",
      name: area,
    })),
    audience: input.audience
      ? {
          "@type": "Audience",
          audienceType: input.audience,
        }
      : undefined,
    knowsAbout: [...siteConfig.keywords],
  };
}

export function buildFAQSchema(items: FAQItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | JsonValue[]
  | { [key: string]: JsonValue };
export type SchemaNode = { [key: string]: JsonValue };

export function buildSoftwareSchema(): SchemaNode {
  return {
    "@type": "SoftwareApplication",
    "@id": absoluteUrl("/#software"),
    name: siteConfig.name,
    applicationCategory: "BusinessApplication",
    applicationSubCategory: "CMMS",
    url: absoluteUrl("/"),
    description: siteConfig.defaultDescription,
    inLanguage: "pl-PL",
    provider: { "@id": absoluteUrl("/#organization") },
    // Features documented in visible home/product sections; no unverified OS, ratings or offers.
    featureList: [
      "Obsługa zgłoszeń usterek",
      "Zlecenia serwisowe",
      "Ewidencja urządzeń",
      "Planowanie przeglądów",
      "Dokumentacja i historia prac",
    ],
  };
}

export function buildPageGraph(input: {
  path: string;
  title: string;
  description: string;
  language: string;
  schemas: SchemaNode[];
  breadcrumbs: BreadcrumbItem[];
}) {
  const url = normalizeCanonical(input.path);
  const webpage: SchemaNode = {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: input.title,
    description: input.description,
    inLanguage: input.language === "pl" ? "pl-PL" : "en",
    isPartOf: { "@id": absoluteUrl("/#website") },
    about: { "@id": absoluteUrl("/#software") },
  };
  const nodes: SchemaNode[] = [
    buildOrganizationSchema(),
    buildWebsiteSchema(),
    buildSoftwareSchema(),
    webpage,
  ];
  if (input.breadcrumbs.length) {
    const id = `${url}#breadcrumbs`;
    nodes.push({ ...buildBreadcrumbSchema(input.breadcrumbs), "@id": id });
    webpage.breadcrumb = { "@id": id };
  }
  const append = (schema: SchemaNode) => {
    if (Array.isArray(schema["@graph"])) {
      for (const child of schema["@graph"])
        if (child && typeof child === "object" && !Array.isArray(child))
          append(child);
      return;
    }
    const { "@context": _context, ...node } = schema;
    if (node["@type"] === "FAQPage" || node["@type"] === "ProfilePage") {
      Object.assign(webpage, node, {
        "@id": `${url}#webpage`,
        "@type": ["WebPage", String(node["@type"])],
      });
      return;
    }
    node["@id"] ??= `${url}#${String(node["@type"]).toLowerCase()}`;
    if (node["@type"] === "Article" || node["@type"] === "BlogPosting") {
      node.publisher = { "@id": absoluteUrl("/#organization") };
      node.mainEntityOfPage = { "@id": `${url}#webpage` };
      node.inLanguage = "pl-PL";
    }
    nodes.push(node);
  };
  input.schemas.forEach(append);
  return {
    "@context": "https://schema.org",
    "@graph": nodes.map(({ "@context": _, ...node }) => node),
  };
}

/** Prevent HTML parser breakout, including user-authored article text. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
