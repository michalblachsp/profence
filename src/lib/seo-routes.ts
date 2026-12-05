import { guides } from '../data/guide';
import { profenceAuthors } from '../data/profence-author';

// Content revision, not the build timestamp. Update after meaningful page changes.
export const contentModified = '2026-12-05';
export const seoRoutes = [
  '/', '/dla-inwestorow', '/kalkulator', '/kontakt', '/poradnik',
  ...profenceAuthors.map(author => author.path),
  ...guides.map(item => `/poradnik/${item.slug}`),
  '/polityka-prywatnosci', '/cookies', '/regulamin',
].map(path => ({ path, lastmod: contentModified }));
