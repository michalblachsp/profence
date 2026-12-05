# Audyt wizualny poradnika ProFence — 5 grudnia 2026

Zakres: 13 artykułów, lista poradnika, szablon i dostępne lokalne materiały. Przegląd lokalnego serwera projektu na 1440 × 900 i 390 × 900. Zrzuty przedstawiają również stan pierwszej wizyty z panelem prywatności. Audyt nie zmienia strony ani nie publikuje zmian.

## Wniosek

Obecny dobór materiałów nie jest wystarczająco dopasowany do tematów. Największy problem stanowią zdjęcia detali rozciągnięte do banerów, powtarzane okładki oraz ilustracje, które nie pokazują przedmiotu artykułu. Dobre materiały techniczne są dostępne, ale część trafia dopiero głęboko do treści. Nie wystarczy zmniejszyć wysokości zdjęć — potrzebne jest przypisanie materiałów według ich funkcji.

## Ustalenia według priorytetu

1. **P1 — zły format i skala okładek.** `a4a9e.png` ma 764 × 1019 px, a szablon pokazuje go w ramce 944 × 472 px (`aspect-ratio:2; object-fit:cover`). Zostaje około 37,5% wysokości oryginału, a szerokość jest powiększana 1,24 raza już przy DPR 1. Na ekranie o DPR 2 potrzeba około 1888 px szerokości. To źródło wielkiego, miękkiego zbliżenia ze screena. Na telefonie proporcja zmienia się na 4:3, ale nadal nie jest to pełny kadr. Dotyczy też innych pionowych tekstur użytych jako banery.
2. **P1 — nietrafione znaczenie okładek.** Furtka nie jest widoczna na okładce artykułu o furtce; brama nie jest widoczna na okładce artykułu o bramie. Pomiarom brakuje szkicu, dopasowaniu kolorów — kontekstu elewacji, a porównaniu orientacji — dwóch układów. Zdjęcie z tej samej kategorii produktowej nie wystarcza do wyjaśnienia tematu.
3. **P2 — powtarzalność.** `a4a9e.png` otwiera cztery artykuły; `255ec.png`, `47c2e.png` i `3d19a.png` są przypisane po dwa razy w danych (wyróżniony artykuł ma w treści większą wersję tej samej sceny). Na liście i w „Czytaj dalej” powtarzają się niemal identyczne kadry.
4. **P2 — moduł montażu nie przyjmuje stylów artykułu.** W przeglądarce `.mounting-heading` nadal ma `display:grid`, kolumny schematów mają po 368 px, a `.mounting-body` ma padding 40 px. Zamierzone nadpisania w `editorial.css` przegrywają z lokalnymi stylami komponentu Astro. Efekt: cała sekcja landing page wciśnięta w kolumnę tekstu, dodatkowy nagłówek i ciasne karty. Należy dodać jawny wariant artykułowy komponentu i dopasować go w jego własnych stylach.
5. **P2 — wejście w tekst jest za długie.** Duży nagłówek, autor, okładka oraz 120 px odstępu przed układem artykułu odsuwają treść w dół. Na telefonie dodatkowo przed podsumowaniem jest rozwinięty spis treści. Lepsze są niższa okładka przedstawiająca temat, krótsze odstępy i zwijany spis treści.
6. **P2 — całe strony katalogu jako ilustracje.** Są tematycznie wartościowe i podpisane, ale zawierają małe angielskie napisy oraz zbędne marginesy. W szczególności na telefonie szczegóły tracą czytelność. Używać wyciętego produktu lub schematu, polskiej legendy HTML i odnośnika do pełnego materiału. Zachować informację o producencie i charakterze przykładu.
7. **P2 — pierwszą wizytę przesłania panel prywatności.** Przy 390 × 900 zajmuje około 382 px wysokości i zakrywa autora/okładkę. To osobny problem pierwszego wrażenia; nie wyjaśnia złego kadrowania na dostarczonym screenie. Panel warto uprościć wizualnie, zachowując dostępne opcje.
8. **P3 — model obrazów jest zbyt ubogi.** Jedno pole `image` obsługuje kartę i okładkę; opis alternatywny to tytuł artykułu. Brakuje osobnych wariantów, kadru, wymiarów i opisów tego, co faktycznie widać. Obrazy okładek są zwykłymi PNG bez `srcset` i `sizes`. Potrzebne pola: cover/card, opis, proporcja, pozycja kadru i podpis/pochodzenie. Same etykiety HD lub konwersja do WebP nie zwiększą szczegółowości oryginału.

## Ocena wszystkich artykułów i zalecany kierunek

| Artykuł | Obecny materiał | Ocena i zalecenie |
|---|---|---|
| Wady i zalety | `255ec.png`, ryflowana deska | Za wąski zakres: pokazuje powierzchnię, nie ogrodzenie. Na okładkę szeroki widok `full.webp`, detal przenieść do odpowiedniej sekcji. |
| Jak zrobić ogrodzenie | `a4a9e.png`, detal słupka | Zły baner. Schemat `fence-parts-hd.webp` dobrze wyjaśnia temat, ale wymaga pełnego kadru, jasnego tła i czytelnej legendy. |
| Koszt 25, 50 i 100 m | `47c2e.png`, gotowe ogrodzenie | Dopuszczalna ilustracja kontekstu; nie wyjaśnia kosztów. Lepszy własny schemat odcinka z elementami wyceny; zdjęcie może pozostać pomocniczo. |
| Kompozyt czy drewno | `c9a7c.png` / `3d19a.png`, ta sama scena WPC | Lepsza rozdzielczość okładki, ale brak drugiego porównywanego materiału. Potrzebne autentyczne, opisane zdjęcie litego drewna i WPC w porównywalnym kadrze. |
| Beton czy grunt | `a4a9e.png`, detal słupka | Zastąpić prezentacją obu istniejących schematów montażu. Są trafne merytorycznie; poprawić osadzenie w artykule. |
| Jak zmierzyć | `56c92.png`, płot w zieleni | Nie pokazuje pomiaru. Potrzebny nowy schemat rzutu: odcinki, narożniki, brama, furtka i oznaczenia wymiarów. |
| Dopasowanie koloru | `ac57a.png`, pojedyncza faktura | Brak elewacji i palety. Potrzebne zestawienie próbek z domem; obecny asset nadaje się wyłącznie na detal. |
| Pięć powierzchni WPC | `8dbe6.png`, jeden słój | Dobry detal, słaba okładka porównania pięciu wariantów. Użyć pięciu istniejących próbek z podpisami i równym kadrem. |
| Deski współwytłaczane | `255ec.png`, ryflowanie | Zdjęcie nie pozwala rozpoznać warstwy ochronnej. Potrzebny zweryfikowany przekrój z opisem; nie oznaczać przypadkowej warstwy na zdjęciu. |
| Sztachety czy przęsła | `a4a9e.png`, detal pełnego przęsła | Pokazuje tylko fragment jednego wariantu. Zestawić `vertical.webp` z `full.webp`, opisać konkretne warianty. |
| Furtka | `3d19a.png`, pełne ogrodzenie | Nietrafione. Wykorzystać wycięty widok furtki z materiału katalogowego (`public/profence/catalog/wicket.webp` do osobnej kontroli jakości) i schemat elementów w treści. |
| Brama przesuwna | `47c2e.png`, ogrodzenie | Nietrafione. Pokazać rzeczywistą bramę z materiału katalogowego; `gate.webp` jest dostępne, ale to produkt na białym tle, więc wymaga `contain`, nie pełnego kadru zdjęciowego. |
| Poziome czy pionowe | `a4a9e.png`, detal słupka | Nie pokazuje porównania. Zestawić `vertical.webp` z `open.webp` lub `full.webp`, zachowując widoczny cały rytm przęsła. |

## Co zachować

Granatowy nagłówek, podstawową typografię, podpisanego autora, podsumowanie i boczny spis treści na dużym ekranie. Zachować schemat elementów, schematy mocowania i pięć próbek powierzchni — to materiały faktycznie pomagające czytelnikowi. Nie ma potrzeby wymieniać całej oprawy graficznej.

## Kolejność napraw

Najpierw usunąć rozciągnięte detale z okładek i skorygować przypisania furtki/bramy. Następnie rozdzielić zdjęcia realizacji, próbki i schematy w modelu danych oraz sposobie renderowania. Dodać porównania obu wariantów i brakujące schematy pomiaru/przekroju. Na koniec uprościć wejście w artykuł, naprawić wariant modułu montażu oraz przygotować responsywne pliki obrazów.

Dowody: `assets.png` (przegląd lokalnych materiałów), zrzuty desktop/mobile w tym katalogu i `checks.json` (pomiary DOM dla 26 widoków). Ocena jest oparta na lokalnym projekcie; nie jest potwierdzeniem stanu produkcji ani pochodzenia/licencji materiałów.
