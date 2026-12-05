import { canonicalUrl } from './site-config.mjs';

export function organizationSchema(origin: string) {
  return {
    '@type': 'Organization', '@id': `${origin}/#organization`,
    name: 'ProFence', legalName: 'SOFTWARE PARTNER sp. z o.o.', url: `${origin}/`,
    logo: { '@type': 'ImageObject', url: `${origin}/brand/profence/logo.png`, width: 512, height: 512 },
    email: 'm.blach@sppro.io', telephone: '+48607268457', taxID: '8943165368',
    address: { '@type': 'PostalAddress', streetAddress: 'ul. Klecińska 125', postalCode: '54-413', addressLocality: 'Wrocław', addressCountry: 'PL' },
  };
}

export function websiteSchema(origin: string) {
  return { '@type': 'WebSite', '@id': `${origin}/#website`, url: `${origin}/`, name: 'ProFence', inLanguage: 'pl-PL', publisher: { '@id': `${origin}/#organization` } };
}

export function breadcrumbSchema(items: {name: string; path: string}[], origin: string) {
  return { '@type': 'BreadcrumbList', itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: canonicalUrl(item.path, origin) })) };
}
