# Kalkulator ProFence — model wolumenowy

Wersja 2026-12-05. Parametry i obliczenia: `src/data/fence-pricing.ts`.
Podstawa: [analiza kosztów i wolumenów](https://docs.google.com/document/d/1aqIVc-gkNg5MaOE-zQLi1-bRkVxYG78D/edit) oraz [arkusz źródłowy](https://drive.google.com/file/d/1tIxYWg7T6xUEVyb12cgOpIpeZwI8_RTu/view).

- Docelowa marża handlowa 25%, VAT sprzedaży 23%. Wcześniejsze 399 zł/mb to cena negocjacyjna dużej partii, nie sztywna cena kalkulatora.
- Osobny import ponosi pełne koszty stałe. Dostawa łączona to warunkowa symulacja udziału w partii 140 m + 4 furtki, z dodatkowym kosztem dowozu 250 zł.
- Pełne moduły 2 m zaokrąglane oddzielnie dla opcjonalnie podanych odcinków. Suma odcinków musi odpowiadać długości.
- Kwoty transportu i rezerwy alokowane wartością zakupu między przęsła i furtki. Cena obu pozycji zawiera udział dostawy; nie dodawać jej drugi raz.
- Koszty są budżetowe: historyczny EXW, kurs 4,0808, szacunkowe pakowanie, furtka 850 zł. Rezerwa należności nie jest stawką cła. Przed ofertą potwierdzić aktualną proformę, BOM, pakowanie, koszty odprawy i transport.
- Automatycznie wyceniany tylko pełny F-02, 160 cm. Inne konfiguracje, >11 W/M oraz zamówienia niewchodzące w partię zbiorczą otrzymują indywidualną wycenę. Brak ekstrapolacji dużych partii na stronie.
- Montaż, fundamenty, brama i rozładunek są poza wynikiem. Nie obliczono magazynowania, kosztu kapitału, marketingu ani kosztów stałych firmy.
- Nie potwierdzono żadnego terminu ani faktycznego zebrania partii łączonej; klient widzi tę zależność przed wyborem i przy wyniku.

Kontrole: `node --test tests/fence-pricing.test.mjs tests/profence-analytics.test.mjs`, `npm run check`, `npm run build`, `node scripts/check-fence-calculator.mjs` (adres przez CALCULATOR_URL). Testy przeglądarkowe wymagają Chrome.

Kontrola referencji: 140 m + 4 furtki, osobny import: koszt 48 085,64 zł, sprzedaż 64 114,19 zł netto / 78 860,45 zł brutto. 20 m bez furtek: 640,47 zł netto/mb osobno lub 428,47 zł netto/mb w partii zbiorczej.

Aktualizacja po audycie kalkulatora: zaznaczenie bramy zwraca status `partial` — kwoty oznaczają tylko przęsła i furtki, nie pełne zamówienie. Suwak długości jest ograniczony do maksymalnej długości obsługiwanej dla wybranej dostawy i liczby furtek; większe wymiary można wpisać ręcznie. Suwak wysokości usunięto, pozostawiając pole liczbowe. Zakres weryfikacji i ograniczenia: [audyt kalkulatora](calculator-audit-2026-12-05.md).
