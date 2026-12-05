# ProFence — audyt copy pod SEO i GEO

Data: 5 grudnia 2026. Zakres: obecna strona https://profence-lp.web.app, kalkulator, strona inwestorów i poradnik. GEO oznacza widoczność i poprawne przedstawianie marki w odpowiedziach generowanych przez AI. Dokument zawiera rekomendacje; nie zmieniono strony ani ustawień publikacji.

## 1. Ocena i główny kierunek

Obecne copy jest dobrą bazą prezentacji oferty: mówi o kompozycie, prywatności, wariantach, kolorach i konfiguracji. Jego największa słabość to niedostatek informacji potrzebnych do samodzielnego podjęcia decyzji. Klient często dowiaduje się, że szczegóły zostaną ustalone przy wycenie, zamiast poznać parametry, ograniczenia i zakres produktu. Dla SEO i GEO ważniejsza od mnożenia fraz będzie kompletna, sprawdzalna odpowiedź na konkretne pytanie.

Rekomendowany kierunek: strona główna jako oferta ogrodzeń kompozytowych; osobne, treściwe strony pełnych paneli oraz bram i furtek; kalkulator z zatwierdzonymi przykładami cen; poradnik oparty na dokumentacji i doświadczeniu z produktem. Nie przebudowywać całego przekazu pod ogólne „ogrodzenia panelowe” tylko ze względu na ich wolumen.

Nie podaję oceny punktowej ani prognozy wzrostu: brak danych o pozycjach, CTR i konwersjach tej domeny pozwalających je uzasadnić.

## 2. Dane i ograniczenia

Podstawa liczbowa: zapisane badanie Senuto z 2026-12-05, 471 unikalnych fraz w pobranych wierszach, rynek PL. Pliki: `priorytety.csv`, `frazy-senuto.csv`, `senuto-raw.json`, `strategia.md` w tym folderze. Wolumeny to estymacje średnich miesięcznych wyszukiwań; nie oznaczają ruchu ProFence ani liczby klientów. Odmian nie sumujemy jako niezależnego rynku. Raport nie określa trudności SEO.

Stan strony sprawdzono przez bezpośrednie pobranie publicznego HTML i nagłówków HTTP oraz porównanie ze źródłami Astro. Narzędzie przeglądania sieci nie otworzyło domeny; bezpośredni odczyt HTTP zadziałał. Wyniki zapisano w `audyt-copy-live.json`. Nie przeprowadzano audytu wizualnego ani nowego pomiaru pozycji w SERP.

Próba pobrania ruchu GA4 dla właściwości ProFence 567389009, okres 2026-11-06–2026-12-05, zakończyła się błędem ponownego uwierzytelnienia. Wcześniejsza analiza nie miała danych Search Console ProFence. Nie ma zatem podstaw, by twierdzić, że konkretny tekst już traci kliknięcia lub że AI obecnie cytuje konkurenta zamiast ProFence. Dokumentacja projektu wskazuje wdrożenie analityki dopiero 5 grudnia.

## 3. Warunki techniczne przed oceną efektów copy — P0

Na stronie głównej, kalkulatorze, stronie inwestorów i sprawdzonym poradniku potwierdzono jednocześnie `meta robots: noindex, nofollow` oraz `X-Robots-Tag: noindex, nofollow`. To blokada indeksacji Google. Dla wersji testowej jest właściwa; na zatwierdzonej domenie produkcyjnej trzeba usunąć obie blokady i sprawdzić wynik HTTP/HTML po publikacji.

`robots.txt` pozwala na pobieranie; nie znosi dyrektywy noindex. `/sitemap.xml` zwraca 404. Canonical wskazuje aktualną domenę Firebase. Przed startem potrzebne są właściwe adresy kanoniczne i mapa wyłącznie stron ProFence.

Na sprawdzonych stronach nie ma JSON-LD. To zadanie uzupełniające: dane organizacji, okruszki, artykuły oraz konkretne produkty tam, gdzie odpowiadają faktycznej treści. Nie dodawać testowych cen jako wiążących ofert ani wymyślonych ocen. Brak schema nie jest sam w sobie blokadą GEO.

Repozytorium zawiera pozostałości Usterka/CMMS, w tym źródło `llms.txt`. Publiczne `/llms.txt` zwraca 404: nie stwierdzono publikacji tego błędnego opisu. Przy przyszłym wdrożeniu nie dopuścić do publikacji starych treści i mapy. Brak llms.txt nie jest tu problemem do naprawy w pierwszej kolejności.

## 4. Dopasowanie copy do popytu

| Fraza z badania | Śr. mies. PL | Obecne pokrycie | Zalecenie |
|---|---:|---|---|
| ogrodzenie kompozytowe | 1 300 | Trafny H1, title i temat strony | Zachować główny temat; rozwinąć konkretne informacje produktowe |
| ogrodzenia kompozytowe | 480 | Dobre | Obsługiwać razem z liczbą pojedynczą |
| ogrodzenia z desek kompozytowych | 480 | Opis systemu WPC, słabsze nazewnictwo w głównych sekcjach | Naturalnie użyć w opisie systemu |
| ogrodzenia panelowe pełne | 1 900 | Jeden wariant w zakładce | Rozbudowana strona pełnych paneli z doprecyzowaniem WPC |
| ogrodzenia pełne | 1 000 | Prywatność dobrze opisana, mało danych wyboru | Ta sama strona pełnych paneli |
| ogrodzenia modułowe | 1 300 | Obecne w title i nadtytule | Wyjaśnić budowę i dobór modułów; pozostawić jako temat wspierający |
| ogrodzenia wpc | 170 | Title, stopka i materiał | Wyjaśnić skrót w pierwszym opisie, nie wymuszać go w H1 |
| brama z deski kompozytowej | 260 | Krótka karta bramy | Osobna wspólna strona bram i furtek z parametrami |
| ogrodzenia modułowe cena | 210 | Kalkulator z cenami testowymi | Zatwierdzone przykłady i dokładny zakres ceny |
| ogrodzenie kompozytowe cena | 50 | Dobry nagłówek sekcji, brak zatwierdzonej odpowiedzi cenowej | Kalkulator jako główny URL intencji cenowej |
| jak zrobić ogrodzenie z deski kompozytowej | 140 | Krótki tekst o dwóch sposobach osadzenia | Rozbudować istniejący poradnik montażowy |
| ogrodzenia kompozytowe wady | 90 | Brak osobnego, pełnego omówienia | Rzetelny poradnik wad i ograniczeń konkretnego systemu |
| sztachety kompozytowe | 2 400 | Wariant pionowy, brak potwierdzonej oferty elementów | Kategoria dopiero po potwierdzeniu samodzielnej sprzedaży |
| ogrodzenia panelowe | 74 000 | Produkt WPC, nie typowa oferta stalowych paneli | Niższy priorytet sprzedażowy; ewentualna strona porównująca systemy |

Intencje szerokich grup zaczerpnięto z wcześniejszej analizy wyników wyszukiwania. Duży wolumen nie jest dowodem dobrego dopasowania do oferty. Pełne panele również obejmują różne materiały — WPC powinno być jednoznaczne w title i treści.

## 5. Audyt sekcji z konkretnymi poprawkami

### Hero: zachować kategorię, poprawić opis

Obecny H1: „Ogrodzenia kompozytowe dopasowane do Twojego domu”. Jest trafny i czytelny. Nie ma potrzeby wymieniać go tylko dla dodania WPC lub słowa „panelowe”. Dokumentacja projektu odnotowuje wcześniejszą decyzję o H1 bez WPC; rekomendacja ją zachowuje.

Obecny opis zaczyna się od „Zadbaj o stylowe i trwałe ogrodzenie swojej posesji”. To ogólna obietnica, którą może złożyć prawie każdy sprzedawca; dodatkowo wyliczenie pomija wariant pionowy.

Proponowany opis:

> Wybierz ogrodzenie z desek kompozytowych WPC na aluminiowych słupkach. Porównaj układ pełny, z prześwitami, mieszany i pionowy. Dobierz kolor oraz powierzchnię, a całość uzupełnij o furtkę i bramę.

Proponowany title: „Ogrodzenia kompozytowe WPC — panele, furtki i bramy | ProFence”. Obecny title jest już poprawny; to mniejszy priorytet niż treść kategorii i indeksacja.

Proponowany meta description: „Ogrodzenia kompozytowe WPC: pełne, z prześwitami, mieszane i pionowe. Porównaj warianty, dobierz furtkę i bramę, przygotuj konfigurację do wyceny.”

### Modele i prywatność: wyraźniej nazwać produkt

„Ile prywatności potrzebujesz?” dobrze prowadzi wybór. Wzmocnić temat przez H2: „Ogrodzenia kompozytowe pełne, z prześwitami i pionowe”, a dotychczasowe pytanie wykorzystać jako nadtytuł. W opisie uwzględnić również układ mieszany.

Dla wariantu pełnego proponowany H3: „Pełne ogrodzenie kompozytowe — więcej prywatności”. Zachować informację, że wypełnienie ogranicza widok; nie zastępować jej niepotwierdzoną obietnicą całkowitej izolacji.

Uzupełnić porównanie wariantów: prześwity, zastosowanie, dostępne wymiary, zgodność z bramą/furtką. Wymiary muszą wynikać z kart produktów. Obecne zakładki są w HTML — nie stwierdzono braku ich treści w źródle.

„Zobacz ogrodzenia pełne” prowadzi obecnie do kalkulatora. Do czasu powstania kategorii lepsze będzie „Skonfiguruj ogrodzenie pełne”. Docelowo osobny link informacyjny do kategorii i osobne CTA wyceny.

### Cena: dobra intencja, niepełna odpowiedź

H2 „Ile kosztuje ogrodzenie kompozytowe?” zachować. Obecna odpowiedź wymienia czynniki, lecz nie pozwala ocenić budżetu. Kalkulator pokazuje stawki testowe, wspólne dla wszystkich modeli i proporcjonalne do powierzchni.

Przed produkcyjną komunikacją cen przygotować trzy zatwierdzone konfiguracje, np. 10, 25 i 50 m przy jasno podanej wysokości. Każda powinna wskazywać: model, zakres elementów, liczbę furtek, cenę netto/brutto, datę, transport, montaż i wyłączenia. Nie używać obecnych stawek testowych jako „ceny rynkowej” ani najniższej ceny oferty.

Proponowany H1 kalkulatora: „Cena ogrodzenia kompozytowego — kalkulator konfiguracji”. Uzupełnić statyczne objaśnienie ceny za metr bieżący przy określonej wysokości, różnicy między m² a mb oraz kosztu kompletnego odcinka. Dynamiczny wynik nie zastępuje odpowiedzi opisowej.

### Budowa systemu: najlepszy punkt wyjścia dla informacji produktowej

Obecna sekcja zawiera konkret: F-02, 2,00 × 1,60 m, 11 desek 160 × 20 mm, słupki 70 × 70 mm. To informacje bardziej użyteczne niż kolejne ogólne obietnice trwałości.

Przenieść parametry także do czytelnej tabeli z nazwą modelu i linkiem do jego karty. Wyjaśnić, co oznacza wymiar modułu: gabaryt, światło czy rozstaw osi. Nie rozstrzygać tego bez dokumentacji. Podane liczby nie zostały niezależnie zweryfikowane z katalogiem w tym audycie.

Opisy „Element mocujący oznaczony na schemacie numerem 5” i „Element połączenia oznaczony ... numerem 7” nie wyjaśniają funkcji. Zastąpić je opisem działania i kompatybilności po sprawdzeniu instrukcji. Udostępnić katalog i instrukcję również jako źródła, a kluczowe informacje zachować w HTML.

### Montaż: temat wymaga praktycznej odpowiedzi

Obecne H2 „Na betonie lub w gruncie” zmienić na „Montaż ogrodzenia kompozytowego — na betonie lub w gruncie”. Zachować rozróżnienie sposobów posadowienia.

Istniejący poradnik zawiera trzy krótkie sekcje: beton, grunt, dane do wyceny. To wprowadzenie, nie pełna instrukcja montażu. Rozwinąć na tym samym URL: elementy i narzędzia, pomiary, kolejność prac, dobór mocowania, wymagane dylatacje według dokumentacji, błędy oraz sytuacje wymagające konsultacji. Nie wymyślać głębokości fundamentów, obciążeń ani uniwersalnych odstępów.

Proponowany tytuł: „Montaż ogrodzenia kompozytowego — beton czy grunt?”. Nie zmieniać URL tylko po to, aby dopisać frazę.

### Furtki i bramy: popyt zasługuje na pełniejszą treść

Obecne H2 „Spójny wygląd ogrodzenia, furtki i bramy” zastąpić „Furtki i bramy z desek kompozytowych”. H3 „Wygodne wejście do ogrodu” zastąpić „Furtka kompozytowa dopasowana do ogrodzenia”, a „Wjazd dopasowany do posesji” — „Brama przesuwna z wypełnieniem kompozytowym”. Korzyści pozostawić w opisach.

Utworzyć `/furtki-i-bramy`: dostępne rozwiązania, wymiary i ograniczenia, konstrukcja ramy, kierunek otwierania, wymagane miejsce, kompatybilność napędu, zakres ceny, zdjęcia detali. Wszystko na podstawie oferty, bez obietnicy dowolnego wymiaru.

Obecne CTA „Poznaj bramy i furtki” prowadzi do kalkulatora. Tymczasowo: „Dodaj bramę do konfiguracji”; docelowo link do strony oferty.

### Materiał: mniej powtórzeń, więcej dowodów

Zachować rozróżnienie zwykłego WPC i profili współwytłaczanych oraz informację o potrzebie czyszczenia. To istotne dla poprawnego przedstawiania produktu.

„Według producenta” i „opisane w katalogu” wymagają wskazania konkretnego producenta, profilu i dokumentu. Obecnie nie dają czytelnikowi łatwej drogi weryfikacji. Rozwinąć porównanie drewno/WPC o rzeczywiste wymagania pielęgnacyjne, możliwości naprawy, ograniczenia i koszt — tam, gdzie są dane.

Link w sekcji porównania powinien prowadzić również do `/poradnik/kompozyt-czy-lite-drewno`, a nie wyłącznie kalkulatora. Nie powielać całego artykułu na stronie głównej.

### Kolory, powierzchnie i galeria

Estetyczne opisy działają jako wsparcie decyzji. Wystarczy doprecyzować H2 na „Kolory ogrodzeń kompozytowych” oraz „Powierzchnie desek kompozytowych WPC”. Nie tworzyć osobnych stron dla każdego odcienia bez odrębnej oferty i treści.

Przy próbkach pokazać dostępność kombinacji profilu, koloru i powierzchni, jeśli jest potwierdzona. Przy zdjęciach wskazać model, kolor, wysokość i pochodzenie. Materiał katalogowy lub poglądowy nie powinien być nazywany realizacją ProFence. Autentyczne realizacje mogą stać się źródłem unikalnej treści: problem klienta, konfiguracja, ograniczenia montażowe i rezultat.

### FAQ i wiarygodność

FAQ jest obecnie skupione na organizacji wyceny. Uzupełnić je o pytania decyzyjne: czym jest ogrodzenie kompozytowe, czym różnią się pełne panele WPC od stalowych 2D/3D, jakie są wady, co obejmuje cena, jakie wymiary są dostępne, jak czyścić dany profil i kiedy montaż na murku jest możliwy.

Odpowiedź powinna zaczynać się od rozstrzygnięcia, następnie podawać warunki i odsyłać do źródła. Nie narzucać sztucznej liczby słów. Nie zastępować nieznanych warunków gwarancji obietnicą marketingową — pozyskać dokument i opisać faktyczny zakres.

Uzupełnić dane podmiotu sprzedającego, jego relację do marki, obszar dostawy, warunki sprzedaży oraz informacje o autorze i weryfikatorze technicznym. Na poradnikach jest autor z imienia i nazwiska, ale brakuje udokumentowanej roli eksperckiej, źródeł i dat merytorycznej aktualizacji. Nie dopisywać fikcyjnego doświadczenia.

### Inwestorzy

Obecne copy dobrze opisuje ogródki lokatorskie, granice osiedla i etapy zamówienia. H1 „Ogrodzenia dopasowane do Twojej inwestycji” jest ogólny. Propozycja: „Ogrodzenia kompozytowe dla deweloperów i inwestycji mieszkaniowych”.

Dołożyć zestawienie wymaganej dokumentacji, przykład podziału odcinków, zakres dostawy, dostępne pliki projektowe i rzeczywistą realizację, jeżeli istnieje. Nie deklarować pomiaru, projektu konstrukcyjnego ani montażu, jeżeli nie są częścią oferty. Wolumeny B2B nie zostały zweryfikowane w wykorzystanym badaniu.

## 6. Architektura treści i kolejność

1. P0: domena produkcyjna, indeksacja, canonical, mapa i usunięcie pozostałości obcej marki z zakresu publikacji. Potwierdzenie cen i dokumentacji produktu.
2. P1: wzmocnienie opisów głównej strony, tabela parametrów, poprawne linki informacyjne; bez przepisywania wszystkiego i bez zmiany zaakceptowanego H1.
3. P1: `/ogrodzenia-panelowe-pelne` — intencja prywatności i wybór pełnego WPC. Strona główna zachowuje nadrzędną ofertę wszystkich wariantów; nowa strona musi mieć odrębną, pogłębioną treść.
4. P1: `/furtki-i-bramy` oraz kompletna treść cenowa na `/kalkulator`.
5. P2: rozbudowa istniejącego montażu i porównania drewno/WPC; nowy poradnik „Ogrodzenia kompozytowe — wady, zalety i ograniczenia”. Powinien przedstawiać cechy konkretnych profili, nie uniwersalne deklaracje o całym materiale.
6. P2: strona porównania „Ogrodzenia panelowe stalowe czy kompozytowe?” przy `/ogrodzenia-panelowe`, jeżeli będzie merytoryczna i jednoznacznie pokaże oferowany materiał. Mniejszy priorytet niż frazy bliskie zakupowi WPC.
7. Warunkowo: sztachety/deski jako kategoria dopiero po potwierdzeniu oddzielnej sprzedaży.

Każdy poradnik powinien prowadzić kontekstowym linkiem do właściwego wariantu lub kalkulatora. Nie tworzyć osobnych URL dla liczby pojedynczej, mnogiej i każdego synonimu. Istniejące krótkie artykuły rozbudować tylko o informacje pomagające w danej decyzji; nie wydłużać mechanicznie do założonej liczby słów.

## 7. GEO — co realnie wdrażać

Oficjalne wskazówki Google łączą widoczność w generatywnym wyszukiwaniu z fundamentami SEO, indeksacją i użyteczną, oryginalną treścią. Nie wymagają specjalnego stylu pisania, llms.txt ani specjalnego schema. To wskazówki dotyczące Google; nie stanowią gwarancji zachowania innych asystentów. Źródło: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide

Dla ProFence rekomenduję jako rozwiązania redakcyjne:

- Jasne definicje i odpowiedzi, które zachowują sens poza otoczeniem strony: nazwa produktu, jego zastosowanie i ograniczenie w jednym opisie.
- Tabele parametrów przypisane do modelu, a nie do nieokreślonej „deski kompozytowej”.
- Powiązanie twierdzeń o odporności i pielęgnacji z dokumentacją konkretnego profilu.
- Aktualne, zatwierdzone przykłady cen z zakresem i datą; spójność między opisem, kalkulatorem i ewentualnymi danymi strukturalnymi.
- Materiały własne: zdjęcia detali, pomiary, instrukcje i opisane realizacje, jeśli są dostępne.
- Spójna tożsamość marki i sprzedawcy oraz czytelne autorstwo treści.

Te działania poprawiają jakość i weryfikowalność informacji. Nie dowodzą ani nie gwarantują uzyskania cytowania. Nie zalecam masowych artykułów generowanych pod pytania AI, ukrytych instrukcji dla modeli ani sztucznych wzmianek o marce.

Google zaleca ocenę kompletności, oryginalności i wartości treści dla odbiorcy. W obecnym poradniku brakuje przede wszystkim praktycznych szczegółów i materiału źródłowego, nie kolejnych powtórzeń frazy. Źródło: https://developers.google.com/search/docs/fundamentals/creating-helpful-content

## 8. Pomiar efektów

Po uruchomieniu indeksacji: zweryfikować Search Console i zapisać bazowy stan indeksowania, zapytań i stron. Oceniać osobno grupy: kompozyt, pełne panele, bramy/furtki, cena i montaż. Śledzić wyświetlenia, kliknięcia, CTR oraz pozycje w kontekście zapytania i strony, a następnie jakość zapytań ofertowych. Porównywać okresy z uwzględnieniem sezonowości; 28 dni może służyć do raportowania, nie jako obietnica czasu osiągnięcia wyniku.

GEO: przygotować stały zestaw pytań zakupowych, np. „Jakie pełne ogrodzenie wybrać do ogrodu?”, „Ile kosztuje ogrodzenie kompozytowe 25 m?”, „Jakie są wady WPC?” i „Czy można zamontować je na murku?”. W kolejnych odczytach zapisywać datę, system, pytanie, źródła, obecność marki i poprawność odpowiedzi. Wyniki są zmienne i taki panel nie jest miarą całego rynku.

Używać dostępnych raportów Search Console dotyczących generatywnego wyszukiwania oraz ruchu odsyłającego w analityce. Rozdzielać wzmiankę bez linku, cytowanie z linkiem i wejście na stronę. Brak kliknięcia nie dowodzi braku widoczności. Zdarzenie otwarcia programu pocztowego nie jest potwierdzonym leadem.

## 9. Decyzja redakcyjna

Zachować główną kategorię „ogrodzenia kompozytowe” i język korzyści. Najpierw uzupełnić konkretne informacje o systemie, cenie i montażu, potem rozwinąć dwie najbliższe ofercie kategorie. Treść powinna pozwalać klientowi porównać rozwiązania i zweryfikować twierdzenia bez konieczności kontaktu przy każdym pytaniu. To najważniejsza luka obecnego copy pod oba cele.
