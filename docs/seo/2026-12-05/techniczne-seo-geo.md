# Techniczne SEO i GEO ProFence

Stan: 5 grudnia 2026. Domena kanoniczna potwierdzona przez właściciela: https://profence.pro.
Zmiany przygotowano lokalnie. Podczas kontroli domena była w propagacji DNS i nie prezentowała jeszcze poprawnego certyfikatu HTTPS. Nie zmieniano DNS ani ustawień kont wyszukiwarek, nie wykonywano publikacji.

## Metadane i indeksowanie

- Każda strona ma osobny tytuł i opis; artykuły mają krótsze tytuły wyszukiwarkowe bez zmiany widocznych nagłówków.
- Canonical, `og:url`, adresy JSON-LD i mapa wskazują jedną domenę HTTPS bez www, końcowego ukośnika (poza `/`), rozszerzenia `.html`, parametrów i fragmentów.
- Produkcja: `index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1`. Strona 404 zawsze ma `noindex, follow` i nie wskazuje kanonicznie strony głównej.
- Dev i `SEO_ENV=preview`: `noindex, follow`; roboty mogą pobrać HTML i odczytać zakaz. Mapa jest pusta, robots.txt nie zgłasza jej wyszukiwarkom.
- Usunięto globalny nagłówek `X-Robots-Tag: noindex, nofollow` z Firebase. Kopie dokumentów TXT w `/dokumenty/` mają `X-Robots-Tag: noindex`; indeksowane są ich wersje HTML.
- `cleanUrls: true` i `trailingSlash: false` normalizują adresy na hostingu. Nie ma przepisywania wszystkich brakujących adresów na home, które powodowałoby soft 404.
- `robots.txt` pozwala na crawl wszystkim robotom, również Googlebot, Bingbot i OAI-SearchBot. Nie zmieniano odrębnej polityki trenowania modeli.

## Mapa strony

`/sitemap.xml`: 22 adresy stron i artykułów, bez 404, parametrów konfiguratora i plików technicznych. Lista artykułów pochodzi z tych samych danych co strony poradnika.
`lastmod` wskazuje faktyczną rewizję treści/danych strukturalnych 2026-12-05; nie zmienia się przy każdym buildzie. Przy kolejnych istotnych aktualizacjach należy aktualizować daty rewizji, w razie potrzeby osobno dla stron. Pominięto ignorowane przez Google `priority` i `changefreq`.

## Dane strukturalne i udostępnianie

- `Organization` i `WebSite` na home; dane firmy odpowiadają stopce i dokumentom prawnym. Logo PNG 512×512 na białym tle.
- `WebPage`, `ContactPage`, `CollectionPage`, `ProfilePage` odpowiednio do strony.
- `Article` dla poradników, rzeczywisty autor `Person`, jego profil, wydawca, język, ilustracja i data aktualizacji widoczna także w HTML. Nie wymyślano dat pierwszej publikacji.
- `BreadcrumbList` powstaje z tego samego komponentu co widoczna ścieżka nawigacji.
- Identyfikatory `@id` łączą stronę, serwis, firmę i autora. JSON-LD jest bezpiecznie serializowany i obecny w statycznym HTML.
- Open Graph oraz Twitter/X `summary_large_image`: adresy bezwzględne, opis, język, typ strony, alt, format i wymiary grafiki.
- 14 grafik JPG 1200×630: wspólna grafika serwisu i osobne podglądy 13 poradników. Generowane z aktualnych tytułów i ilustracji przy buildzie; bez zewnętrznych usług.
- Nie dodawano fikcyjnych ocen, cen `Offer`, magazynowych stanów dostępności, lokalizacji salonu ani obietnic FAQ rich results.

## Wydajność

Fonty przekonwertowano bez usuwania glifów z TTF na WOFF2: 665 568 → 210 252 B (około 68% mniej). Zachowano warianty kroju i `font-display: swap`, dodano preload podstawowego Manrope 400 oraz licencje OFL. Hashowane pliki `/_astro/` mają roczny cache immutable, fonty tygodniowy cache. Robots i mapa mają krótki cache 5 minut. Główny obraz zachowuje responsywne warianty i wysoki priorytet ładowania.
To zmniejszenie transferu; nie jest deklaracją zmierzonych wyników terenowych Core Web Vitals.

## GEO — zakres i ograniczenia

Treść i linki są dostępne w HTML bez uruchamiania JavaScript, strony nie ograniczają fragmentów odpowiedzi i dużych podglądów zdjęć. Powiązanie autora, firmy i artykułu ułatwia interpretację źródła. Nie dodano `llms.txt`: Google oficjalnie go nie wykorzystuje do widoczności ani rankingu. Sam plik nie stanowi wymagania pojawienia się w AI Overviews/AI Mode.

Aktualna dokumentacja Google wskazuje również ustawienie **Settings → Search generative AI** w Search Console. Po weryfikacji domeny należy sprawdzić, czy witryna jest objęta opcją **Include my site's links and content** lub dziedziczy ją z właściwości nadrzędnej. Ustawienie konta nie jest metatagiem i nie zostało zmienione w tym zadaniu.

## Walidacja i wydanie

```sh
npm run check
npm test
npm run prepare:hosting
# Weryfikacja obejmuje gotowe HTML, metadane, JSON-LD, mapę i lokalne odwołania.
npm run check:seo

# Osobny test wersji roboczej:
SEO_ENV=preview npm run build
SEO_EXPECT_MODE=preview npm run check:seo
# Powrót do produkcji przed publikacją:
npm run prepare:hosting
```

Po propagacji DNS:

1. Potwierdzić poprawny HTTPS na `profence.pro`; w Firebase podłączyć `www.profence.pro` jako przekierowanie na domenę bez www, jeśli ma być obsługiwana. Aliasów Firebase nie dodawać do mapy; ich canonical wskazuje domenę produkcyjną.
2. Opublikować przygotowany build i sprawdzić nagłówki strony głównej, poradnika, mapy, robots.txt i prawdziwego nieistniejącego adresu (status 404).
3. Zweryfikować właściwość domenową `profence.pro` w Google Search Console, zgłosić `https://profence.pro/sitemap.xml`, sprawdzić URL Inspection i ustawienie Search generative AI.
4. Zgłosić tę samą domenę/mapę w Bing Webmaster Tools. Sprawdzić dane w Rich Results Test na opublikowanych adresach. Lokalna kontrola JSON-LD nie zastępuje walidacji Google.
5. Uaktualnić adres strumienia GA4 z aliasu Firebase na `https://profence.pro`. Kod pomiarowy już dopuszcza nową domenę, nadal wyłącznie po zgodzie.

## Źródła pierwotne sprawdzone 2026-12-05

- [Google: optymalizacja dla generatywnych funkcji wyszukiwania](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Google: Search generative AI control](https://support.google.com/webmasters/answer/16908024)
- [Google: tworzenie mapy strony](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google: robots meta i X-Robots-Tag](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag)
- [Google: Article](https://developers.google.com/search/docs/appearance/structured-data/article)
- [Google: Organization](https://developers.google.com/search/docs/appearance/structured-data/organization)
- [OpenAI: OAI-SearchBot i pozostałe roboty](https://developers.openai.com/api/docs/bots)
- [Firebase: podłączenie domeny i HTTPS](https://firebase.google.com/docs/hosting/custom-domain)
