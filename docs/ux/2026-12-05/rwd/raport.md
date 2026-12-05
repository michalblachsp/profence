# Testy telefonów i RWD — 5 grudnia 2026

## Wynik

23 strony ProFence, 276 kombinacji strony i szerokości:

- Chrome: 184 przypadki, szerokości 320, 390, 600, 768, 900, 1024, 1101 i 1440 px.
- WebKit (silnik Safari): 92 przypadki, szerokości 320, 390, 768 i 1440 px.
- Zero poziomego przepełnienia dokumentu, brakujących obrazów i błędów JavaScript w końcowym skanowaniu.
- Oczekiwane odpowiedzi HTTP: 200 dla stron i 404 dla strony błędu.
- Interakcje w obu silnikach: 320×740, 390×844, 844×390 i 768×1024 — wszystkie przeszły.
- `npm test`: 10/10; `npm run check`: zero błędów i ostrzeżeń (jedna sugestia edytora); `npm run build`: poprawny build 23 stron.
- Osobny test kalkulatora: ceny dostawy osobnej/łączonej, VAT, podział na odcinki, furtki, duże zamówienia i warianty wymagające indywidualnej oferty — poprawne.

## Wprowadzone poprawki

- Menu mobilne ma ograniczenie wysokości do widocznego okna i własne przewijanie; zamyka się po Escape, kliknięciu poza menu, wyborze linku i przejściu na układ desktopowy.
- Większe pola dotyku liczników, suwaków, kategorii poradnika, kropek galerii, FAQ i linków stopki.
- Wyszukiwarka poradnika i wybory kalkulatora mają tekst 16 px; kontrolki wyboru co najmniej 48 px wysokości.
- Naprawiono przepełnienie natywnego pola wyboru dostawy w WebKit przy 320 px. Długi tekst mieści się w kontrolce; pełne warianty są dostępne po otwarciu listy.
- Usunięto pętlę powiadomień ResizeObserver w schematach montażu: aktualizacja wysokości odbywa się w kolejnej klatce, wyłącznie po zmianie szerokości.
- Obraz główny ma responsywne warianty WebP 640/960/1440/1920 px, jawne wymiary, `sizes`, priorytet pobierania i ładowanie bez opóźnienia. Wariant 640 px ma około 63 KB zamiast 357 KB pliku PNG (około 82% mniej). Przeglądarka wybiera wariant zależnie od szerokości i gęstości ekranu.

## Zakres interakcji

Menu i zamykanie klawiaturą, zakładki modeli i strzałki klawiatury, otwieranie/przełączanie/zamykanie galerii oraz przywracanie przewijania, przeliczanie kalkulatora i synchronizacja wymiarów, wyszukiwanie i filtrowanie poradnika, pusty wynik, walidacja pustego formularza kontaktowego, ustawienia prywatności i odrzucenie analityki. Wizualnie sprawdzono również kontrolki kalkulatora w Safari i menu w orientacji poziomej.

Testy wykonano lokalnie na gotowym buildzie, w przeglądarkach automatyzowanych; nie na fizycznych telefonach. Nie wysyłano rzeczywistych zapytań e-mail ani nie wdrażano witryny. Nie wykonywano pomiarów terenowych Core Web Vitals. Na początku istniejący zestaw zawierał 11 błędów dotyczących starszych funkcji; równoległe porządkowanie projektu usunęło te nieaktualne testy. Wynik 10/10 dotyczy aktualnego zestawu, a nie naprawy tamtych funkcji w ramach RWD. Końcowy skan wykonano na odizolowanej kopii buildu, ponieważ w workspace trwały równoległe zmiany.

## Powtórzenie

Uruchom serwer projektu lub podgląd buildu, następnie:

```sh
RWD_URL=http://127.0.0.1:4323 node scripts/check-rwd.mjs
RWD_URL=http://127.0.0.1:4323 RWD_BROWSER=webkit node scripts/check-rwd.mjs
RWD_URL=http://127.0.0.1:4323 node scripts/check-rwd-layout.mjs
RWD_URL=http://127.0.0.1:4323 RWD_BROWSER=webkit node scripts/check-rwd-layout.mjs
CALCULATOR_URL=http://127.0.0.1:4323 node scripts/check-fence-calculator.mjs
```

Wymagany jest Chrome oraz silnik Playwright WebKit (`npx playwright install webkit`). `RWD_OUTPUT` pozwala zmienić katalog raportów skanowania. Wyniki końcowe: `chrome-scan.json`, `webkit-scan.json`, `summary.json`; zrzuty: `safari-calculator.png`, `safari-menu-landscape.png`.
