# ProFence — strona główna i dla inwestorów: UX, copy, SEO i GEO

5 grudnia 2026. Aktualizacja kierunku po doprecyzowaniu użytkownika.

Zakres: wyłącznie `/` i `/dla-inwestorow`, ich sekcje, nawigacja i wezwania do działania. Poradniki nie są oceniane. Kalkulator uwzględniono wyłącznie jako cel linków. Dokument zastępuje wcześniejszą rekomendację głównego pozycjonowania na frazy kompozytowe: nadrzędnym celem strony głównej są teraz „ogrodzenie panelowe” i „ogrodzenia panelowe”. Nie wdrożono zmian na stronie.

## Podstawa oceny

Audyt ekspercki struktury treści, źródeł Astro i HTML strony odczytanego w tej rozmowie. Nie jest badaniem użytkowników ani pomiarem skuteczności konwersji; proponowana kolejność jest hipotezą do weryfikacji po publikacji. Nie przeprowadzono w tym zakresie wizualnego testu mobilnego ani pełnego testu formularzy.

Wcześniejszy odczyt Senuto: „ogrodzenie panelowe” 60 500, „ogrodzenia panelowe” 74 000 średnich wyszukiwań miesięcznie PL; nie sumować odmian. „Ogrodzenia panelowe pełne” 1 900. To popyt wyszukiwawczy, nie ruch ProFence. Frazy inwestorskie nie mają zweryfikowanych wolumenów w wykorzystanym badaniu. Brak dostępnego odczytu GA4 i Search Console nie pozwala potwierdzić punktów porzucania strony.

## 1. Diagnoza customer journey

Strona główna obecnie:
Hero → modele → cena → budowa przęsła → montaż → bramy → kolory → powierzchnie → materiał → galeria → proces → kontakt → inwestorzy → FAQ.

Największe problemy:

- Po modelach użytkownik trafia do wyceny, potem do technicznych części i montażu, następnie wraca do wyboru wyglądu. Konfiguracja jest rozbita na kilka odległych etapów.
- Powód wyboru kompozytu pojawia się dopiero po kolorach i powierzchniach. Osoba przychodząca z ogólnego zapytania „ogrodzenie panelowe” za późno otrzymuje wyjaśnienie rodzaju systemu.
- Galeria jest po szczegółach technicznych. Obrazy w hero i modelach już pomagają rozpoznać produkt, więc nie jest to brak wizualizacji; jednak pełniejsza inspiracja pojawia się za późno w procesie wyboru.
- FAQ następuje po kontakcie. Użytkownik czyta końcowe odpowiedzi bez równie wyraźnego kolejnego kroku na końcu.
- Blok inwestorski przerywa zakończenie ścieżki klienta indywidualnego. Link w menu już istnieje, więc nie ma potrzeby wymuszać pełnej sekcji B2B między kontaktem a FAQ.
- Wiele różnych obietnic przycisków prowadzi do tego samego kalkulatora: „Zobacz ogrodzenia pełne”, „Poznaj bramy i furtki”, „Dobierz materiał”. Oczekiwany rezultat kliknięcia różni się od rzeczywistego.

Strona inwestorska obecnie:
Hero → zastosowania → konfiguracja → materiał → zakres wyceny → proces → checklista → FAQ → formularz.

Jest bardziej uporządkowana niż strona główna. Główna wada: inwestor poznaje zakres współpracy dopiero po rozbudowanym wyborze konfiguracji i materiale. Cztery sekcje — zakres, proces, checklista i formularz — częściowo powtarzają informacje o wysyłaniu danych i ustalaniu szczegółów.

## 2. Docelowa kolejność strony głównej

Logika: rozpoznaj produkt → oceń korzyść → wybierz wariant i wygląd → sprawdź budżet → potwierdź technikę i warunki → zapytaj.

| Kolejność | Sekcja | Pytanie klienta i decyzja |
|---|---|---|
| 1 | Hero: ogrodzenia panelowe ProFence | Co to jest i czy chodzi o system, którego szukam? |
| 2 | Krótkie wyjaśnienie systemu i korzyści WPC | Dlaczego rozważyć ten rodzaj paneli? |
| 3 | Modele: pełne, z prześwitami, mieszane, pionowe | Jakiego poziomu prywatności potrzebuję? |
| 4 | Galeria produktu | Jak wybrany układ wygląda przy domu? |
| 5 | Kolory i powierzchnie jako jeden etap wyboru | Jak dopasować wykończenie do posesji? |
| 6 | Furtki i bramy | Czy skompletuję całe ogrodzenie i wjazd? |
| 7 | Cena i konfiguracja | Od czego zależy budżet i jak uzyskać wycenę? |
| 8 | Budowa przęsła i parametry | Co faktycznie dostaję i jak jest zbudowane? |
| 9 | Sposoby montażu | Czy system pasuje do mojego podłoża? |
| 10 | Proces zakupu i dostawa | Co stanie się po wysłaniu zapytania? |
| 11 | FAQ | Jak rozstrzygnąć pozostałe wątpliwości? |
| 12 | Kontakt i końcowe CTA | Przechodzę do konfiguracji albo rozmawiam z doradcą |

Sekcja 2 nie powinna oznaczać przesunięcia całego długiego porównania materiałów tuż pod hero. Przenieść na górę krótki wstęp i trzy konkretne korzyści z obecnej sekcji materiałowej. Pełne porównanie WPC/drewno połączyć z informacją techniczną w sekcji 8. Dzięki temu wybór modeli pozostaje wysoko.

Sekcja 5 może zachować dwa obecne komponenty i projekty graficzne, ale powinny tworzyć wspólny etap z jednym podsumowaniem. Nie trzeba przebudowywać wszystkich kart.

Blok inwestorski: link „Dla inwestorów i deweloperów” pozostaje w menu; krótki odnośnik pod hero może szybciej oddzielić ścieżkę B2B. Obecny duży banner usunąć z głównej narracji B2C lub skrócić do takiego odnośnika. Nie powtarzać go jako kolejnego finału po kontakcie.

Cena jest w pozycji 7 dla osoby poznającej produkt. Dla zdecydowanych klientów potrzebny jest od początku skrót „Cena i wycena” do `#cena` oraz przycisk „Skonfiguruj ogrodzenie”. Użytkownik nie powinien być zmuszony do przejścia całej narracji przed zobaczeniem kosztu. Na etapie testów można porównać obecną pozycję ceny z proponowaną; nie ma danych dowodzących, że cena wyżej sama w sobie szkodzi.

## 3. Docelowa kolejność strony dla inwestorów

Logika: sprawdź dopasowanie do inwestycji → ustal zakres dostawy → oceń produkt i wymagania → poznaj współpracę → przekaż projekt.

| Kolejność | Sekcja | Rola |
|---|---|---|
| 1 | Hero: ogrodzenia panelowe dla inwestorów i deweloperów | Nazwanie odbiorcy, materiału i kolejnego kroku |
| 2 | Zastosowania: ogródki lokatorskie, granice osiedla, strefy wspólne | Rozpoznanie własnej inwestycji |
| 3 | Zakres oferty i wyceny | Co dostarczamy, co jest opcją i co wymaga osobnego uzgodnienia |
| 4 | Konfiguracja i parametry systemu | Warianty, wysokości, podział odcinków, wykończenie, bramy |
| 5 | Materiał, utrzymanie i wymagania montażowe | Ocena trwałości, eksploatacji i dopasowania technicznego |
| 6 | Proces współpracy i dostawy | Odpowiedzialność stron i kolejność uzgodnień |
| 7 | FAQ inwestora | Odpowiedzi o etapowaniu, montażu, terminach i dokumentacji |
| 8 | Checklista + formularz + kontakt do opiekuna | Jeden spójny blok przekazania zapytania |

Najważniejsza zmiana to przesunięcie zakresu oferty z pozycji 5 na 3. Inwestor powinien wcześnie rozpoznać, czy rozmawia o dostawie systemu, czy również o usługach. Nie dopisywać montażu, pomiaru ani projektu konstrukcyjnego jako oferowanych usług bez potwierdzenia.

Checklistę przenieść obok formularza lub bezpośrednio nad nim. Nie powtarzać tych samych wymagań w osobnej sekcji, formularzu i długim opisie procesu. Na telefonie umieścić krótkie wymagane minimum przed polami, a rozwinięcie dokumentacji poniżej lub w dostępnym rozwijanym bloku.

Obecny nagłówek „W wycenie uwzględnimy” brzmi jak ustalony pakiet, choć lista zawiera elementy warunkowe. Proponowane brzmienie: „Zakres oferty dobieramy do projektu”, z wyraźnym podziałem na elementy systemu, opcjonalne furtki/bramy/transport i osobno uzgadniane prace.

## 4. Nawigacja i CTA — konieczne uzupełnienie zmiany kolejności

### Strona główna

- Hero: główny przycisk „Zobacz modele” → `#modele`; pomocniczy „Skonfiguruj ogrodzenie” → `/kalkulator`.
- W menu zapewnić skrót „Cena i wycena” → `#cena`. Nie dodawać wszystkich sekcji jako równorzędnych pozycji.
- Karty modeli: „Skonfiguruj wariant pełny” zamiast „Zobacz ogrodzenia pełne”, jeżeli celem nadal jest kalkulator.
- Bramy: „Dodaj bramę do konfiguracji” zamiast „Poznaj bramy i furtki”, jeśli link prowadzi do kalkulatora.
- Materiał i galeria służą poznawaniu produktu: nie muszą zawierać kolejnego dużego przycisku wyceny.
- Końcowy blok po FAQ: główny przycisk „Skonfiguruj ogrodzenie”, pomocniczy „Porozmawiaj z doradcą”. Obecny końcowy kontakt preferuje telefon, chociaż główna ścieżka strony prowadzi do kalkulatora.
- Powierzchnia jest obecnie przenoszona do linków kalkulatora, ale aktywna zakładka modelu nie stanowi globalnego wyboru dla wszystkich linków. Przed komunikatem „Twoja konfiguracja” należy zapewnić spójne przenoszenie wskazanego modelu i powierzchni albo wyraźnie odróżnić oglądanie od wyboru.

### Strona inwestorska

- Główne CTA w hero: „Przygotuj zapytanie dla inwestycji” → `#zapytanie`. „Prześlij projekt” może sugerować bezpośredni upload, którego formularz nie realizuje.
- Nagłówek i menu tej strony powinny kierować główny przycisk do formularza inwestorskiego, nie do ogólnego `/kalkulator`. Obecnie współdzielony nagłówek wysyła do kalkulatora B2C.
- „Przygotuj zapytanie o wycenę” na przycisku formularza odpowiada rzeczywistemu działaniu; zachować.
- Przed przyciskiem jasno powiedzieć: wiadomość otworzy się w programie pocztowym, projekt należy dołączyć ręcznie i dopiero potem wysłać. Obecny komunikat to wyjaśnia, ale znajduje się pod przyciskiem. Pozostawić bezpośredni adres e-mail jako alternatywę.

### Telefon i dostępność

Wariant nagłówka na obu stronach ma `overlay`, czyli w aktualnym CSS nie jest przyklejony podczas przewijania. Na mniejszych ekranach CTA wyceny znika z nagłówka do menu. To obserwacje ze źródeł, nie wynik testu na urządzeniu.

Propozycja do prototypu: po minięciu hero lekki pasek z jednym przyciskiem, osobnym dla B2C i B2B. Sprawdzić, czy nie zasłania zgód, pól, stopki i treści oraz czy nie zajmuje zbyt dużo wysokości. Przesunąć sekcje w DOM, a nie tylko wizualnie przez CSS, aby kolejność czytania, tabulatora i ekranu była spójna.

## 5. Copy pod SEO i GEO w ramach tych dwóch stron

### Strona główna

Title: „Ogrodzenia panelowe kompozytowe — furtki i bramy | ProFence”.

H1: „Ogrodzenia panelowe dopasowane do Twojego domu”.

Opis: „Modułowe ogrodzenia panelowe z desek kompozytowych WPC na aluminiowych słupkach. Wybierz układ pełny, z prześwitami, mieszany lub pionowy. Dopasuj kolor i powierzchnię, a całość uzupełnij o furtkę i bramę”.

Meta description: „Ogrodzenia panelowe z desek kompozytowych WPC. Porównaj modele pełne, z prześwitami i pionowe. Dobierz kolor, furtkę i bramę oraz przygotuj wycenę”.

H2 powinny nazywać temat tam, gdzie obecnie są zbyt ogólne: „Modele ogrodzeń panelowych”, „Ile kosztuje ogrodzenie panelowe z kompozytu?”, „Budowa i parametry przęsła”, „Montaż ogrodzenia panelowego — beton czy grunt”. Nie wstawiać tej samej frazy do każdego nagłówka.

W pierwszym wyjaśnieniu systemu lub FAQ dodać neutralne rozróżnienie: oferta dotyczy panelowego systemu kompozytowego, którego wypełnienie tworzą deski WPC; stalowe panele 2D/3D to inny rodzaj konstrukcji. Nie deklarować przewagi cenowej ani identycznego montażu. Słowo „panelowe” ma wynikać z rzeczywistej konstrukcji oferowanego systemu.

Zachować konkretne parametry F-02 i rozwinąć je w tabeli po potwierdzeniu dokumentacji. Wyjaśnić znaczenie wymiarów i zakres zestawu. Obecne odwołania do „katalogu” i „producenta” powinny wskazywać konkretny dokument lub profil. Galeria powinna rozróżniać zdjęcia katalogowe i realizacje własne.

### Strona inwestorska

Title: „Ogrodzenia panelowe dla deweloperów i inwestorów | ProFence”.

H1: „Ogrodzenia panelowe dla inwestycji mieszkaniowych”.

Opis: „Ogrodzenia z wypełnieniem kompozytowym WPC do ogródków lokatorskich, granic osiedli i stref wspólnych. Prześlij plan inwestycji lub zestawienie odcinków — przygotujemy konfigurację i wycenę z określonym zakresem dostawy”.

Meta description: „Ogrodzenia panelowe WPC dla deweloperów: ogródki lokatorskie, granice osiedli i strefy wspólne. Zapytaj o konfigurację i wycenę dla swojej inwestycji”.

Strona główna odpowiada za kategorię ogólną, a inwestorska za zastosowanie B2B. Nie powielać na obu stronach tych samych długich opisów materiału i nie traktować dwóch URL jako równorzędnych celów dla ogólnej frazy.

Na stronie B2B dodać praktyczne parametry i dokumenty dostępne projektantowi, jeżeli istnieją. Osobno wyjaśnić zakres dostawy, warunki doboru montażu i sposób potwierdzania etapowania. Obecna ostrożność w obietnicach jest właściwa; brak konkretu należy uzupełniać potwierdzonymi danymi, nie bardziej stanowczym sloganem.

## 6. Wspólne uwagi SEO/GEO i kryteria sprawdzenia

W odczycie obu stron potwierdzono `noindex, nofollow` w HTML i nagłówku serwera. Na wersji testowej to celowe; przed rozpoczęciem pozycjonowania docelowej produkcji należy zapewnić indeksację. Zmiana kolejności sekcji nie daje sama w sobie gwarancji wzrostu pozycji ani cytowań AI.

Dla GEO priorytetem są jednoznaczne, aktualne informacje o systemie, modelach, dostawcy i warunkach oferty. Czytelny układ pomaga odbiorcy, ale nie istnieje potwierdzona „idealna kolejność sekcji dla AI”. Zasady Google opierają widoczność generatywną na fundamentach SEO i wartości treści: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide.

Przed wdrożeniem sprawdzić w krótkich testach:

1. Czy nowa osoba rozpoznaje, że oferta panelowa dotyczy kompozytu?
2. Czy znajduje wariant, cenę i sposób montażu bez czytania całej strony?
3. Czy po kliknięciu dostaje to, co zapowiada przycisk?
4. Czy inwestor rozumie zakres dostawy i trafia do formularza B2B?
5. Czy obie osoby wiedzą, że przygotowanie maila nie oznacza jego wysłania?

Po publikacji mierzyć przejścia do właściwego zapytania i liczbę kwalifikowanych kontaktów. Nie uznawać samego kliknięcia mailto, scrollowania lub czasu na stronie za dowód skutecznej sprzedaży. Nie ma obecnie danych, by przypisać konkretnej zmianie procentowy wzrost konwersji.

Rekomendowana kolejność prac: uporządkowanie sekcji → korekta CTA i rozdzielenie ścieżek B2C/B2B → dopasowanie hero i nagłówków do fraz panelowych → uzupełnienie danych technicznych i zakresu oferty → testy ścieżek na desktopie i telefonie. Poradniki pozostają poza tym etapem.
