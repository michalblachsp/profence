export const profenceAuthor = {
  name: 'Michał Błach',
  title: 'mgr inż.',
  displayName: 'mgr inż. Michał Błach',
  path: '/poradnik/autorzy/michal-blach',
  image: '/profence/contact.webp',
  description: 'W ProFence pomaga dobrać wariant ogrodzenia kompozytowego i zebrać informacje potrzebne do przygotowania oferty. W poradnikach opisuje wybór materiału, elementy systemu, sposoby montażu oraz zakres wyceny.',
};

export function authorSchema(origin: string) {
  const url = new URL(profenceAuthor.path, origin).href;
  return {
    '@type': 'Person',
    '@id': `${url}#person`,
    name: profenceAuthor.name,
    honorificPrefix: profenceAuthor.title,
    url,
    image: new URL(profenceAuthor.image, origin).href,
    description: profenceAuthor.description,
    worksFor: { '@id': `${origin}/#organization` },
  };
}
