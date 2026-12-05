# Audyt copy i designu maili oraz PDF ProFence

Data: 5 grudnia 2026. Audyt bieżących plików lokalnych, bez zmieniania szablonów i bez wysyłania wiadomości.

## Wniosek

Identyfikacja wizualna jest spójna i stanowi dobrą bazę: granat, morski, piaskowy i miedziany akcent, powtarzalny znak marki, czytelne wyróżnienie sumy, osobisty podpis. Największy problem stanowią hierarchia informacji i komunikacja statusu wyceny. Dokument wygląda bardziej ostatecznie niż wynika to z jego zawartości. Mail jest długi, za późno pokazuje wynik i nie daje równie jasnej odpowiedzi na pytanie „co teraz?”.

Priorytetem jest rozdzielenie czterech komunikatów: potwierdzenie kontaktu, szacunek orientacyjny, szacunek bez bramy oraz potwierdzenie konfiguracji do indywidualnej wyceny. Następnie należy poprawić hierarchię i responsywność, a dopiero później dekoracje.

## Zakres i dowody

- Odczytano `functions/src/email-template.ts`, `quote-pdf.ts`, `quote.ts`, `inquiry.ts`, `mail-attachments.ts`, model cen i ustawienie Reply-To w `index.ts`.
- Zbudowano backend i wygenerowano sześć podglądów: contact, calculator, partial, manual, long, plot.
- Wykonano 18 zrzutów maili w Chrome: sześć wariantów przy 320, 390 i 640 px. Oceniono wizualnie reprezentatywne rendery oraz pomiary szerokości wszystkich wariantów.
- Wyrenderowano PDF-y partial, manual, long, plot oraz dodatkowy przypadek z długimi polami i 170 wierszami opisu. Oceniono stronę główną, krótką stronę dodatkową i automatyczną stronę kontynuacji.
- Pomiary kolorów wykonano z wartości sRGB zapisanych w szablonie.
- Dowody: `output/email-audit/`; podglądy źródłowe: `output/email/` i `output/pdf/`. Są to lokalne artefakty podglądowe, mogą być nadpisane następnym uruchomieniem skryptu.
- Istniejący raport `docs/tests/formularze-email-pdf-2026-12-05.md` opisuje wcześniejsze doręczenie do Gmail i zgodność kwot. W tym audycie nie powtarzano wysyłki i nie potwierdzano stanu produkcji.
- Render Chrome nie jest testem wyglądu w Gmail, Outlook ani Apple Mail. Nie zweryfikowano aktualnie dark mode, czytnika ekranu, druku fizycznego ani wszystkich skrajnych długości pól. Audyt nie obejmuje oceny prawnej ani poprawności założeń kosztowych importu.

## Ustalenia według priorytetu

P1 = istotna niejasność wpływająca na decyzję klienta. P2 = użyteczność i czytelność. P3 = dopracowanie.

| ID | Priorytet | Ustalenie i dowód | Zalecenie |
| --- | --- | --- | --- |
| 01 | P1 | Wariant manual ma temat „Twoja wycena orientacyjna…”, preheader obiecujący szacunek, oznaczenie „Wycena PDF” i krok „Sprawdź wycenę”. W PDF nie ma kwoty. `email-template.ts:66–74, 111–122`. | Temat i nagłówek: „Konfiguracja przyjęta do indywidualnej wyceny”. Załącznik: „Podsumowanie konfiguracji”. Osobny następny krok: sprawdzenie danych przez opiekuna i kontakt w sprawie oferty. |
| 02 | P1 | W partial duża suma nazywa się tylko „Razem brutto”. Wyłączenie bramy jest w innych miejscach. Mail nie ma osobnego wiersza bramy w tabeli cen; PDF go ma. `email-template.ts:94–106`, `quote-pdf.ts:245`. | Przy samej kwocie „Szacunek brutto bez bramy”; poniżej „Brama zostanie wyceniona osobno”. W tabeli maila dodać bramę z opisem „poza sumą”. |
| 03 | P1 | „Budżet dostawy w cenie” i „transport wymaga potwierdzenia” są poprawnymi zastrzeżeniami, ale nie wyjaśniają wprost możliwej zmiany kwoty. Model dzieli całość kosztu między przęsła i furtki. | Jednoznacznie: „Kwota uwzględnia szacowany koszt transportu. Ostateczny koszt dostawy potwierdzimy dla wskazanego adresu”. Nie nazywać dostawy bezpłatną ani gwarantowaną. |
| 04 | P1 | Kolor, powierzchnia i podłoże widnieją jako wybrana konfiguracja, ale nie są parametrami `quoteFor()` / `estimateFence()`. To stwarza wrażenie, że każda pokazana opcja została indywidualnie skalkulowana. | Rozdzielić „Parametry uwzględnione w szacunku” i „Preferencje do potwierdzenia” lub dodać przy preferencjach krótkie objaśnienie. Nie twierdzić, że opcje na pewno zmienią cenę — nie wynika to z kodu. |
| 05 | P2 | Miedziana kapsuła z ikoną pobierania wygląda jak przycisk, ale jest elementem `span`, bez linku. `email-template.ts:111`. | Zmienić na neutralny wiersz z ikoną załącznika. Faktycznym działaniem ma być odpowiedź na mail lub działający mailto. Nie tworzyć fikcyjnego adresu pobierania PDF. |
| 06 | P2 | Najpierw duży hero, numer i pełna tabela danych, dopiero potem cena. W teście 390 px mail calculator ma 2389 px wysokości, partial 2430, plot 2636; wariant long 4429. To wyniki konkretnych próbek, zależne od danych i fontu. | W pierwszym ekranie pokazać status, kwotę brutto lub informację o wycenie indywidualnej oraz główne wyłączenie. Szczegóły konfiguracji niżej. Długi opis inwestycji po wyniku i instrukcji odpowiedzi. |
| 07 | P2 | Wszystkie pięć wariantów kalkulatora ma przy 320 px dokument szerokości ok. 329 px. Contact mieści się w 320 px; wszystkie próbki przy 390/640 px mieszczą się w oknie. | Przebudować blok numer/data na układ pionowy przy wąskim ekranie, umożliwić łamanie identyfikatora i nazwy pliku, ograniczyć minimalne szerokości tabel. Po zmianie ponowić pomiar całego dokumentu; nie zakładać jednego winnego elementu. |
| 08 | P2 | Drobne szare teksty są blade. Zmierzone kontrasty: #7b8995/biały 3,59:1; #7b8995/#f6f9f9 3,39:1; #6f7f8e/biały 4,12:1; mały morski napis #7cc4c4/#1f6f8b 2,85:1. | Przyjąć cel projektowy co najmniej 4,5:1 dla małych tekstów. Przyciemnić szarości i rozjaśnić tekst statusu na morskim tle. Sprawdzić również stany wymuszone przez klientów pocztowych. |
| 09 | P2 | PDF używa 6–8 pt dla dużej części informacji, a tabela ma wartości 7 pt. Pięć kafli konfiguracji jest wąskich. Wyłączenia i dane kontaktowe wymagają powiększenia na telefonie. | Główna treść i wartości 9–10 pt, objaśnienia ok. 8,5–9 pt; uprościć układ, a metrykę pozostawić drugorzędną. To zalecenie projektowe, nie stwierdzenie naruszenia normy PDF. |
| 10 | P2 | W PDF kolumna „CENA JEDN.” nie mówi „netto” ani „za m / szt.”. Cena przęsła jest średnią q.fence / długość, a nie stawką bazową modułu. Informacja o średniej istnieje, lecz jest bardzo mała. | Nagłówek „Śr. cena netto”; wartości „… zł/m” i „… zł/szt.”. Przy tabeli czytelne objaśnienie, że to wartości średnie z alokacją kosztów dostawy i podstawą sumy są wartości pozycji. |
| 11 | P2 | Nawet samo `sections` wymusza nową stronę PDF. Próbka plot ma drugą stronę z jedną linijką „Odcinki (m): 30; 20; 30; 20”. `quote-pdf.ts:321–339`. | Krótkie odcinki i krótką notatkę umieszczać na stronie głównej; przenosić dopiero po pomiarze dostępnego miejsca. |
| 12 | P2 | W teście 170 linii opisu PDF ma pięć stron. Strona 3 dodana automatycznie nie ma nagłówka ProFence ani numeru konfiguracji u góry; ma tylko stopkę firmy i numer strony. Nagłówek jest wywołany ręcznie na stronach 1 i 2. | Powtarzać skrócony nagłówek z numerem na każdej kontynuacji, zarezerwować dla niego margines. Kontrolować przepływ treści zamiast polegać wyłącznie na automatycznym podziale PDFKit. |
| 13 | P2 | „Co dalej?” jest nisko. W calculator odpowiedź proponowana jest tylko przy zmianie danych; klient z poprawną konfiguracją nie dostaje wyraźnego polecenia kontynuacji. Kontakt/manual nie określają czasu odpowiedzi. | Dodać działanie: „Jeśli konfiguracja się zgadza, odpisz: Proszę o ofertę”. Termin odpowiedzi podać dopiero po uzgodnieniu realnego SLA; nie wymyślać obietnicy 24 h. |
| 14 | P2 | Nazewnictwo miesza „wycenę”, „szacunek”, „ofertę”, „zestawienie”. Manual PDF ma też treść „Szacunek obejmuje…” i blok ważności mimo braku policzonego szacunku. | Stosować słownik: szacunek = kwota orientacyjna; konfiguracja = dane do przygotowania ceny; oferta = późniejsze potwierdzone warunki. Treść zastrzeżeń uzależnić od statusu. |
| 15 | P3 | „Spokój po Twojej stronie” jest hasłem marki, lecz jako główny nagłówek maila transakcyjnego nie informuje o wyniku. „Przygotowaliśmy zestawienie… a zestawienie…” powtarza słowo. | Nagłówek opisujący rezultat; hasło można przenieść do drobniejszego elementu marki. Wstęp skrócić do 1–2 zdań. |
| 16 | P3 | PDF ma metrykę „Ważność: Do potwierdzenia w ofercie”, drugi blok ważności oraz linię „Potwierdzenie ustaleń przed zamówieniem” wyglądającą jak miejsce podpisu. | Metrykę zmienić na „Status: szacunek orientacyjny / do wyceny”. Zostawić jedno objaśnienie warunków i prosty kontakt zamiast pozornej sekcji akceptacji. |
| 17 | P3 | Długi techniczny identyfikator w stopce maila różni się zapisem od numeru PF w treści i nazwie PDF. Domana odpowiedzi sppro.io różni się od profence.pro. | Eksponować jeden numer PF. Zachować techniczny identyfikator w systemie. Przy opiekunie jasno pokazać powiązanie marki ProFence z SOFTWARE PARTNER; domenę nadawcy zmieniać dopiero po konfiguracji i weryfikacji poczty. |
| 18 | P3 | PDF nie zawiera ilustracji modelu, a „Pełny” nie identyfikuje produktu równie dobrze jak kod F-02. Z kolei zdjęcie opiekuna jest małym kadrem sytuacyjnym. | Dla automatycznego wariantu podać „F-02 · pełny · 180 cm”. Opcjonalnie dodać małą, zatwierdzoną ilustrację odpowiadającą konfiguracji. Zdjęcie opiekuna wykadrować bardziej portretowo. Nie wstawiać wizualizacji sugerującej niepotwierdzoną specyfikację. |

## Gotowe propozycje copy

### Potwierdzenie kontaktu

**Temat:** Otrzymaliśmy Twoje zapytanie | ProFence

**Preheader:** Sprawdzimy przesłane informacje i skontaktujemy się w sprawie wyceny.

**Nagłówek:** Twoje zapytanie dotarło

**Treść:** Dziękujemy za przesłane informacje. Sprawdzimy konfigurację i skontaktujemy się z Tobą, aby ustalić szczegóły potrzebne do przygotowania oferty.

**Działanie:** Masz projekt lub zdjęcia miejsca montażu? Odpowiedz na tę wiadomość i dołącz pliki. Jeśli nie masz jeszcze wszystkich danych, pomożemy je uzupełnić.

### Szacunek automatyczny

**Temat:** Szacunek ogrodzenia: {kwota brutto} | ProFence

**Preheader:** Podsumowanie konfiguracji i PDF. Sprawdź zakres i odpowiedz, aby otrzymać ofertę.

**Nagłówek:** Twój szacunek ogrodzenia

**Wynik:** {kwota} brutto · szacunek orientacyjny

**Zakres blisko kwoty:** Materiał i szacowany koszt transportu. Bez montażu, fundamentów i rozładunku. [Furtki: {liczba} — tylko gdy wybrane.]

**Działanie:** Jeśli konfiguracja się zgadza, odpisz: „Proszę o ofertę”. Potwierdzimy szczegóły, dostępność oraz ostateczną cenę i warunki dostawy.

**Załącznik:** Szczegółowe zestawienie znajdziesz w załączonym PDF: {numer}.pdf.

**Zastrzeżenie:** To szacunek orientacyjny. Wysłanie zapytania nie jest zamówieniem. Ostateczną cenę i warunki potwierdzimy w ofercie.

### Szacunek częściowy

**Temat:** Szacunek bez bramy: {kwota brutto} | ProFence

**Nagłówek:** Szacunek przęseł [i furtek] — bez bramy

**Wynik:** {kwota} brutto — bez bramy

**Wyjaśnienie:** Wybrana brama przesuwna nie jest uwzględniona w tej kwocie. Wycenimy ją osobno po ustaleniu wymiarów i wyposażenia.

**Działanie:** Odpowiedz na tę wiadomość, aby doprecyzować bramę i otrzymać ofertę na cały zakres.

### Konfiguracja do indywidualnej wyceny

**Temat:** Konfiguracja przyjęta do wyceny | ProFence

**Preheader:** Ta konfiguracja wymaga indywidualnego sprawdzenia. Jej podsumowanie znajdziesz w PDF.

**Nagłówek:** Przygotujemy indywidualną wycenę

**Treść:** Otrzymaliśmy Twoją konfigurację. {Powód odpowiedni do modelu, wysokości lub transportu}. Sprawdzimy szczegóły i skontaktujemy się w sprawie oferty. Załączony PDF zawiera podsumowanie danych, bez ceny.

**Działanie:** Sprawdź konfigurację poniżej. Jeśli chcesz ją uzupełnić, odpowiedz na tę wiadomość.

**Tytuł PDF:** Podsumowanie konfiguracji do wyceny

Powyższe teksty są propozycją redakcyjną. Obietnicę kontaktu należy powiązać z rzeczywistym procesem obsługi; sam szablon nie zapewnia jej wykonania.

## Zalecany układ

**Mail kalkulatora:** kompaktowa marka → wynik i status → co obejmuje / czego nie obejmuje kwota → jedno główne działanie → informacja o załączniku → skrót konfiguracji → dodatkowe dane → opiekun → krótka stopka.

**Mail kontaktowy:** potwierdzenie odbioru → co zrobi opiekun → jak uzupełnić dane → kopia zapytania → kontakt i stopka.

**PDF:** marka + typ dokumentu + numer → krótki opis inwestycji → status i suma, jeśli wyliczona → parametry → tabela zakresu → czytelne wyłączenia → dostawa / kolejne kroki → opiekun. Dodatkowa strona tylko przy rzeczywistym braku miejsca.

Kwota brutto powinna być główną informacją dla klienta indywidualnego; netto i VAT pozostają widoczne w rozbiciu. Dokument manual nie potrzebuje tabeli udającej gotowy cennik z powtarzanym „Do ustalenia” w każdej komórce.

## Elementy, które warto zachować

- Spójna paleta i znak marki pomiędzy mailem a PDF.
- Jasne podpisanie PDF numerem i datą; polskie znaki w obejrzanych renderach są poprawne.
- Brak fałszywej sumy 0 zł w wariancie manual.
- Rozbicie netto / VAT / brutto i wyróżnienie brutto.
- Osobisty podpis opiekuna i działające adresy tel/mailto w HTML.
- Treść HTML oraz text/plain; logo zbudowane w HTML pozostaje niezależne od załadowania zdjęcia.
- PDF jest załącznikiem, a grafiki maila częściami inline; załączniki wejściowe klienta kierowane są do obsługi.
- Informacja o obwodzie działki bez odjęcia otworów jest już obecna — należy zachować ją przy danych, nie ukrywać w ogólnych warunkach.

## Mail do obsługi i wersja tekstowa

Mail do obsługi jest prostym dokumentem HTML z kopią tekstu. To wystarcza funkcjonalnie, ale temat nie rozróżnia statusu i nie zawiera numeru PF. Warto pokazać na początku: źródło zapytania, status, numer PF, kwotę albo przyczynę braku kwoty, kontakt, potem konfigurację i opis. Reply-To już kieruje do klienta. Nie dodawać ozdobnego hero do wiadomości operacyjnej.

Wersja text/plain powtarza zakres szacunku z `summary()` i ponownie na końcu. Jej początek obiecuje przygotowanie odpowiedzi również w automatycznym wariancie; HTML skupia się na gotowym zestawieniu i odpowiedzi klienta. Należy generować wspólną treść zależną od statusu, zachowując równoważny sens w HTML i tekście.

## Kolejność wdrożenia i odbioru

1. Rozdzielić copy czterech wariantów, doprecyzować sumę bez bramy, transport oraz preferencje nieuwzględniane w obliczeniu.
2. Przenieść wynik i kolejne działanie do góry maila, usunąć pozorny przycisk PDF, skrócić powtórzenia.
3. Naprawić szerokość 320 px, poprawić kontrast i typografię PDF.
4. Zmienić paginację PDF, etykiety cen jednostkowych i metrykę statusu.
5. Zweryfikować 320/390/640 px, fallback Arial, obrazy wyłączone, długie wartości i numer pliku. Następnie rzeczywisty Gmail, Outlook i Apple Mail, w jasnym i ciemnym trybie.
6. Sprawdzić PDF dla: zera furtek, bramy, modelu manual, dostawy łączonej, krótkich odcinków, długiego e-maila, maksymalnego opisu i licznych nowych linii. Każda strona ma zachować identyfikację i nie nakładać treści na stopkę.

Warunek odbioru: klient po pierwszym ekranie wie, czy otrzymał cenę, co obejmuje kwota, gdzie jest załącznik i co ma zrobić dalej. Mail nie przewija się poziomo; PDF jest czytelny bez drobnych zastrzeżeń ukrywających istotny zakres.
