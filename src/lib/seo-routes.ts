import { guides } from '../data/guide';
import { profenceAuthor } from '../data/profence-author';

// Content revision, not the build timestamp. Update after meaningful page changes.
export const contentModified = '2026-12-05';
export const seoRoutes = [
  '/', '/dla-inwestorow', '/kalkulator', '/kontakt', '/poradnik',
  profenceAuthor.path,
  ...guides.map(item => `/poradnik/${item.slug}`),
  '/polityka-prywatnosci', '/cookies', '/regulamin',
].map(path => ({ path, lastmod: contentModified }));
