# Wdrożenie zmian po audycie — 2026-12-05

Opublikowano Firebase Hosting, wersja 5b48625ef637cfa0.

- Ujednolicono przykłady cen F-02 do 180 cm, zgodnie z kalkulatorem.
- Publiczny kalkulator otrzymuje gotowe ceny sprzedaży, bez kosztów zakupu, kursów, frachtu i marży. Kontrola builda blokuje publikację tych danych oraz nazw dostawcy.
- Dodano przełącznik klient indywidualny (brutto) / inwestor (netto + brutto) w kalkulatorze.
- Dodano uzgodnione informacje o transporcie, polecanych montażystach, dwuletniej gwarancji na erozję sztachet, zmiennej dostępności i terminie oferty.
- Usunięto publiczne nazwy i linki do producenta oraz trzy strony katalogu z brandingiem. Źródła zachowano wyłącznie w prywatnym katalogu repozytorium. Produkcyjny adres dawnego katalogu zwraca 404.
- Odstępy sekcji zmniejszono z 80 do 64 px i z 56 do 40 px na telefonach.
- Dodano responsywne obrazy w modelu pełnym i hero inwestorów.
- Dodano administracyjne statusy sprzedaży oraz raport rzeczywistych przychodów i kosztów. Instrukcja: docs/analytics/pomiar-i-cpl.md. Wymaga uzupełniania danych; brak automatycznego CRM i importu konwersji offline do Ads.

Weryfikacja: 26 testów frontendowych i 22 backendowe; Astro/TS 0 błędów; SEO 25 stron; skan publicznych artefaktów; test śledzenia z symulowaną siecią dla desktop/mobile, zgody i braku zgody, błędu/retry oraz pojedynczej zaakceptowanej konwersji. Nie wysyłano nowych rzeczywistych zapytań.

Lighthouse lokalnej wersji produkcyjnej, tryb mobilny: wydajność 62, dostępność 100, best practices 100, SEO 100; LCP 3,4 s, TBT 3120 ms, CLS 0,001. Są to dane laboratoryjne, nie terenowe Core Web Vitals ani pełna ocena WCAG. Wydajność pozostaje obszarem do dalszej optymalizacji.

Domena www: DNS CNAME do profence-lp.web.app, potwierdzona własność i aktywny host; redirectTarget profence.pro. Certyfikat w stanie CERT_VALIDATING podczas ostatniej kontroli — HTTPS www nie jest jeszcze potwierdzony jako działający.

Pkt 7 pozostaje propozycją formularza inwestycyjnego (kontakt, lokalizacja, termin, opis, dokumentacja). Showroom odłożono zgodnie z prośbą. CTA z pkt 5 wymaga decyzji co do zaproponowanej treści.
