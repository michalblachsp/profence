# Audyt metadanych i podglądów — 5 grudnia 2026

Sprawdzono publiczne odpowiedzi HTTPS profence.pro, źródła projektu i aktualny katalog dist. Nie zmieniano kodu ani wdrożenia.

## Wyniki

- 24/24 adresy z publicznego sitemap.xml: HTTP 200, unikalne tytuły i opisy, zgodne canonical i og:url, index/follow.
- Open Graph i Twitter: tytuły zgodne z title, opisy OG zgodne z meta description; summary_large_image. Dane są w HTML, bez wykonywania JS.
- Wszystkie 14 grafik OG: HTTP 200, JPEG 1200×630, około 35–104 kB. Obejrzano komplet grafik. Tekst nie wychodzi poza kadr; drobne podpisy schematów są słabo czytelne w miniaturach.
- Strona główna i podstrony usługowe korzystają ze wspólnej grafiki. 13 artykułów ma osobne grafiki. Dla kalkulatora i inwestorów warto przygotować własne obrazy.
- Favicon SVG: HTTP 200, poprawny MIME, kwadratowy viewBox. Apple touch icon: HTTP 200, PNG 180×180. Brak deklarowanego fallbacku PNG/ICO; /favicon.ico i /favicon.png zwracają 404. SVG sam w sobie nie jest błędem; fallback poprawiłby zgodność. Manifest nie jest podłączony — opcjonalny dla instalacji aplikacji.
- Żądania ze wskazanymi User-Agent Facebook, X, LinkedIn i WhatsApp dostały HTTP 200 oraz og:image. To test dostępności z tego środowiska, nie dowód odświeżenia cache ani rzeczywistego wyglądu w tych aplikacjach.
- robots.txt pozwala na indeksowanie i wskazuje poprawną mapę. Nieistniejący adres zwraca prawdziwy HTTP 404. HTTP głównej domeny przechodzi na HTTPS.
- https://www.profence.pro/ nie zestawia połączenia w Node ani curl (connection reset). Odczyt DNS: domena główna A 199.36.158.100; www A 213.186.33.5; osobny odczyt CNAME www wskazuje profence-lp.web.app. Wymaga sprawdzenia DNS oraz konfiguracji domeny/certyfikatu hostingu; docelowo przekierowanie www na https://profence.pro/.
- Lokalny npm run check:seo: PASS, 25 dokumentów HTML i 24 URL mapy; kontrola canonical, robots, JSON-LD i zasobów. npm run test:seo: 4/4 PASS. JSON-LD pobrane online jest poprawnym JSON; nie wykonywano zewnętrznego Rich Results Test.

## Priorytety

1. Naprawić HTTPS i przekierowanie wariantu www.
2. Dodać favicon.ico i PNG 48×48, zadeklarować fallback.
3. Opcjonalnie osobne grafiki dla kalkulatora i inwestorów oraz większe napisy w miniaturach.

Dowody: output/metadata-audit/live-audit.json; komplet miniatur contact-sheet.png; poglądowa karta link-preview.png. Podgląd jest symulacją z metadanych, nie zrzutem aplikacji społecznościowej. Końcowy wygląd i cache zależą od platformy.
