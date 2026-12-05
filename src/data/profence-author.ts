import guideAuthors from './guide-authors.json';

export const profenceAuthor = {
  name: 'Michał Błach',
  title: 'mgr inż.',
  displayName: 'Michał Błach',
  path: '/poradnik/autorzy/michal-blach',
  image: '/profence/contact.webp',
  description: 'Magister inżynier, absolwent Politechniki Wrocławskiej. W ProFence odpowiada za przygotowanie ofert pod względem technicznym i formalnym oraz uzgadnianie warunków handlowych. Koordynuje dobór rozwiązań do wymagań inwestycji i ustala z klientami zakres zamówień.',
};

export const konradAuthor = {
  name: 'Konrad Szymonow',
  title: '',
  displayName: 'Konrad Szymonow',
  path: '/poradnik/autorzy/konrad-szymonow',
  image: '/profence/authors/konrad-szymonow.svg',
  description: 'Specjalista z wieloletnim doświadczeniem w budownictwie i pracach wykończeniowych, obejmującym budowę domów, zagospodarowanie posesji oraz realizację ogrodzeń. W ProFence zajmuje się zagadnieniami wykonawczymi, ze szczególnym uwzględnieniem przygotowania podłoża, organizacji prac i montażu systemów ogrodzeniowych.',
};

export const kacperAuthor = {
  name: 'Kacper Mielczarek',
  title: '',
  displayName: 'Kacper Mielczarek',
  path: '/poradnik/autorzy/kacper-mielczarek',
  image: '/profence/authors/kacper-mielczarek.jpeg',
  description: 'Absolwent Uniwersytetu Ekonomicznego we Wrocławiu. W ProFence odpowiada za koordynację zamówień i obsługę formalną procesu sprzedaży. Weryfikuje kompletność dokumentacji, potwierdza ustalenia z klientami oraz koordynuje przepływ informacji na kolejnych etapach realizacji zamówienia.',
};

export const profenceAuthors = [profenceAuthor, konradAuthor, kacperAuthor];

export function authorSchema(origin: string, author = profenceAuthor) {
  const url = new URL(author.path, origin).href;
  return {
    '@type': 'Person',
    '@id': `${url}#person`,
    name: author.name,
    ...(author.title ? { honorificPrefix: author.title } : {}),
    url,
    image: new URL(author.image, origin).href,
    description: author.description,
    ...(author.path === profenceAuthor.path ? { alumniOf: { '@type': 'CollegeOrUniversity', name: 'Politechnika Wrocławska' } } : author.path === kacperAuthor.path ? { alumniOf: { '@type': 'CollegeOrUniversity', name: 'Uniwersytet Ekonomiczny we Wrocławiu' } } : {}),
    worksFor: { '@id': `${origin}/#organization` },
  };
}

export function guideAuthor(slug: string) {
  const key = (guideAuthors as Record<string, string>)[slug];
  return profenceAuthors.find(author => author.path === `/poradnik/autorzy/${key}`) || profenceAuthor;
}
