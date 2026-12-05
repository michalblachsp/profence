# Aktualizacja kosztów ProFence — 05.12.2026

Zastępuje parametry budżetowe opisane w `fence-pricing-2026-12-05.md`. Kwoty kosztowe są netto, przed odzyskiwalnym VAT importowym. To budżet, nie nowa oferta producenta ani spedytora.

## Zweryfikowane źródła

- [NBP, tabela 236/A/NBP/2026 z 04.12.2026](https://nbp.pl/statystyka-i-sprawozdawczosc/kursy/tabela-a/): USD/PLN **4,1175**, poprzednio 4,0808 z 02.12.2026. Nie uwzględnia spreadu banku.
- [DrobnicaMorska / MAG](https://drobnicamorska.pl/), kalkulator odczytany 05.12.2026, trasa **Qingdao → Gdańsk**, ładunek na paletach, numer sesji kalkulacji LCL-261205-2921:
  - 2,6451 m³ / 1530 kg: fracht 262 USD, dokumenty 35 USD, THC 93 USD, wydanie 46 USD; razem **436 USD** (poprzednio 565 USD).
  - 9,5 m³ / 5000 kg: fracht 941 USD, dokumenty 35 USD, THC 333 USD, wydanie 150 USD; razem **1459 USD** (poprzednio 1924 USD).
  - 11 m³ / 5500 kg: komunikat **MIX / wycena indywidualna**, bez automatycznej stawki. Model kończy automatyczne szacowanie na najwyższym sprawdzonym punkcie 9,5 W/M; nie oznacza to granicy możliwości przewozu.
  - Widoczne przeliczenia portalu 1736 PLN i 5807 PLN nie zgadzają się z aktualną tabelą NBP. Model używa sum USD × 4,1175: odpowiednio 1795,23 PLN i 6007,4325 PLN.
- Aktualny cennik publiczny MAG wskazuje 99 USD/W/M dla Qingdao–Gdańsk, zgodnie z odczytem. To sam fracht. Nie mieszamy go z pełnym kosztem portu ani ofertami innych portali o innych zakresach i terminach.
- Szczegółowa oferta `23sets fence quotation Michal Blach2.xlsx`: standardowe 20 modułów 2 × 1,8 m kosztuje **1992,86 USD**, czyli **99,643 USD/moduł**. Zestawy wystawowe i dodatkowe deski kosztują 449,54 USD. Poprzedni model błędnie używał 2442,40/23 i wysokości 1,6 m. Nowy model nie przelicza automatycznie pozostałych wysokości.
- Faktura i packing list Macrotech-202499: 2442,40 USD EXW, 23 zestawy mieszane, 2,6451 m³, 1530 kg brutto. Packing list wskazuje Tianjin–Bergen, więc Qingdao–Gdańsk jest założeniem nowej dostawy, nie rekonstrukcją historycznej trasy.

## Zasady budżetu

Cena zakupu nadal pochodzi z 2024 r. i wymaga aktualnego potwierdzenia. Objętość i masa nowych partii są proporcją historycznej partii mieszanej, nie nowym packing listem. Minimum 1 W/M i wartości poniżej 2,6451 W/M są założeniami budżetowymi. Pomiędzy sprawdzonymi punktami stosujemy interpolację sumy frachtu i portu; poniżej pierwszego: 35 + 401 × W/M / 2,6451 USD. Powyżej 9,5 W/M cena całkowita nie jest podawana.

Pozostałe założenia pozostają jawne: furtka 850 PLN zakupu, ok. 0,3624 m³ i 85,87 kg; odbiór EXW/eksport 1800 PLN; agencja i ubezpieczenie 450 PLN; kraj 1600 PLN. Rezerwa 2650 PLN jest skalowana wartością zakupu względem poprzedniej bazy 33734,183652 PLN. To rezerwa na należności, akcesoria, braki i różnice, nie stawka cła ani potwierdzona odprawa.

Cena sprzedaży = koszt / 0,75 (marża 25% od sprzedaży); brutto = netto × 1,23. Dostawa łączona: udział wartości zakupu w partii 140 m + 4 furtki oraz 250 PLN dodatkowego dowozu. Długości odcinków są zaokrąglane niezależnie do pełnych modułów 2 m.

## Wyniki

| Przęsła | Furtki | Koszt importu netto PLN | Sprzedaż netto PLN | Sprzedaż brutto PLN | Przęsła netto/mb PLN |
|---:|---:|---:|---:|---:|---:|
| 20 m | 0 | 9137,09 | 12182,78 | 14984,82 | 609,14 |
| 40 m | 0 | 14280,06 | 19040,08 | 23419,30 | 476,00 |
| 70 m | 0 | 21981,09 | 29308,11 | 36048,98 | 418,69 |
| 100 m | 0 | 29678,75 | 39571,67 | 48673,15 | 395,72 |
| 140 m | 0 | 39942,30 | 53256,41 | 65505,38 | 380,40 |
| 140 m | 4 | 44500,20 | 59333,60 | 72980,33 | 378,95 |
| 200 m | 0 | wymaga wyceny | — | — | — |

140 m + 4 furtki: poprzedni koszt 48085,64 PLN → nowy 44500,20 PLN, różnica **−3585,44 PLN**. Rozkład (kolejno, z zachowaniem bazy rezerwy): sam kurs +364,85 PLN; nowy LCL −1914,64 PLN; korekta EXW −2035,65 PLN. Suma różnic jest uzgodniona w arkuszu. Spadek ceny sprzedaży netto wynosi 4780,59 PLN.

## Co da się odtworzyć z 2024 r.

Potwierdzony koszt towaru 2442,40 USD + dopłata za dowóz/eksport 218 USD = **2660,40 USD**. Dopłata 218 USD nie jest frachtem do Polski. Brak faktur morskich, odprawy i kursów faktycznych płatności uniemożliwia podanie rzeczywistego historycznego kosztu pod drzwi. Porównanie w Excelu odnosi się do poprzedniego modelu z 02.12.2026, nie do udokumentowanych pełnych kosztów poniesionych w 2024 r.

Poza modelem: montaż, fundamenty, rozładunek, magazynowanie, finansowanie, marketing, koszty stałe firmy i cash flow VAT importowego. Kod celny i należności trzeba ustalić przed wiążącą ofertą.

## Weryfikacja

Testy cen: 180000 kombinacji długości/furtek/trybu dostawy, granice objętości i zaokrąglenia odcinków. HTML wewnętrzny uzgodniony z modelem strony w 20 scenariuszach; 200 m nie zwraca pozornej pełnej ceny. Excel: formuły, zmiana kursu, brak kursu, zerowa rezerwa, uzgodnienie różnic i podgląd trzech arkuszy. Backend kopiuje tę samą tabelę cen ze źródła strony.

## Publikacja — 05.12.2026

Po zgodzie użytkownika opublikowano kalkulator wraz z polami wymiarów działki. Firebase Hosting: wersja `5a6eff0cbaa00dd1`; zadanie publikacji `1796468302610` zakończone sukcesem. Funkcje: zadanie `1796468352990` zakończone sukcesem; `submitInquiry`, `sendInquiryEmails` i `cleanupInquiries` mają stan ACTIVE oraz nowe hashe wdrożenia. Sprawdzono stronę produkcyjną: 140 m + 4 furtki = 59333,60 PLN netto; 40 × 30 m działki daje 140 m i odcinki 40;30;40;30 z tym samym wynikiem. Endpoint zgłoszeń odpowiada 405 na GET, zgodnie z kontraktem POST. Nie wysyłano testowych zgłoszeń ani maili.

Kontrole przed publikacją: Astro/TypeScript, 19 testów strony, 11 testów backendu, 3 testy maili/PDF, build oraz SEO (25 stron). Zrzut potwierdzenia: `outputs/01a245bf-9a16-71b0-9fce-05455139b74f/kalkulator-produkcja.png`.
