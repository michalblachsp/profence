# Audyt kalkulatora — 5 grudnia 2026

## Przyczyny zgłoszonych problemów

- Brama nie miała ceny w źródłowym modelu. Jej zaznaczenie zmieniało jedynie opis wyłączeń; główna kwota wyglądała nadal jak suma zamówienia.
- Długość rozliczana jest pełnymi modułami 2 m. Zmiana np. 25 → 26 m nie zmienia liczby 13 modułów; 26 → 26,1 m wymaga 14 modułów i zwiększa cenę. To świadome założenie kosztowe, nie brak reakcji suwaka.
- Suwak długości obejmował 0,1–1000 m. Przy domyślnej jednej furtce limit osobnej dostawy wynosi 184 m; ponad 81% zakresu suwaka prowadziło do wyceny indywidualnej. Bez furtek limit wynosi 190 m, a dla dostawy łączonej 140 m (maksymalnie 4 furtki).
- Z 281 całkowitych wysokości 20–300 cm tylko 160 cm ma model cenowy. Pozostałe 280 wartości wymaga oferty. Pozostałe układy również nie mają potwierdzonych stawek.
- Przy niepoprawnych wartościach formularza opis mógł nadal wyglądać jak poprawna informacja o dostawie.

## Poprawki

- Brama oznacza status częściowej kalkulacji. Główna suma to „Wycena indywidualna”; kwota przęseł i furtek pozostaje jako wyraźnie opisany szacunek bez bramy. Zapytanie e-mail zawiera również ten częściowy szacunek.
- Suwak długości ma dynamiczny maksymalny zakres zależny od liczby furtek i dostawy. Pole liczbowe nadal dopuszcza zamówienia do 1000 m. Zbyt duża liczba furtek wyłącza suwak z wyjaśnieniem. Zmiana dostawy nie obcina wpisanej długości zamówienia.
- Usunięto suwak wysokości sugerujący ciągły zakres cen. Pozostawiono pole wysokości i opis ograniczenia do 160 cm.
- Widoczne wyjaśnienie rozliczenia pełnych modułów i osobnego zaokrąglania odcinków.
- Niepoprawne pola wyświetlają komunikat walidacyjny, bez starego opisu wyceny.

## Zakres weryfikacji

- 180 000 kombinacji: długość 0,1–1000 m co 0,1 m × 9 liczb furtek × 2 sposoby dostawy. Kontrola monotoniczności, progów modułów, netto/brutto, alokacji kosztów i ciągłości granicy wyceny.
- 1405 kombinacji: każda całkowita wysokość 20–300 cm × 5 modeli.
- 200 limitów suwaka: 0–99 furtek × 2 sposoby dostawy, wartości na granicy i bezpośrednio ponad nią.
- Regresja referencyjnej kalkulacji 140 m + 4 furtki: 64 114,19 zł netto; ceny źródłowe nie zostały zmienione.
- 966 przypadków macierzy przeglądarkowej: Chromium i WebKit, szerokości 1440, 390 i 320 px. Długości graniczne, furtki, dostawy, wysokości, wszystkie modele, kolory, powierzchnie, podłoża, odcinki i błędne wartości.
- Dodatkowe kontrole w każdym środowisku: klawiaturowa obsługa suwaka (Home/End), zaznaczenie/odznaczenie bramy, granice licznika furtek, parametry URL i ich walidacja, brak poziomego przewijania i błędów JavaScript.
- Formularz: brak i błędny e-mail, błędny kod pocztowy blokują przygotowanie wiadomości; poprawne dane przygotowują zapytanie; lista załączników i komunikat o konieczności ręcznego wysłania. Testy nie wysyłają e-maili.

Uruchomienie: `npm test`, `npm run check`, `npm run prepare:hosting`, `CALCULATOR_URL=http://127.0.0.1:4323 node scripts/check-fence-calculator.mjs`, `node scripts/check-calculator-matrix.mjs`.
Macierz wymaga Chrome i silnika Playwright WebKit. Adres można zmienić przez `CALCULATOR_URL`. Zrzuty są w ignorowanym katalogu `output/calculator-audit/`.

## Pozostałe ograniczenia biznesowe

To nadal kalkulator orientacyjny pełnego F-02, 160 cm. Brakuje danych cenowych do automatycznej wyceny bram, innych wysokości i modeli, montażu oraz transportu ponad 11 W/M. Kolor, powierzchnia i podłoże są preferencjami do oferty, nie mnożnikami ceny. Rozszerzenie rzeczywistej wyceny wymaga stawek dostawcy i transportu; nie zastępowano ich arbitralnymi mnożnikami.
