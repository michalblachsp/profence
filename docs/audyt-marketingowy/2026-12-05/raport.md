# ProFence — audyt marketingu, sprzedaży, SEO, UX i IT

Data: 5 grudnia 2026. Ocena publicznego profence.pro oraz aktualnego lokalnego projektu. Audyt bez zmian w witrynie i kampaniach.

## Zakres i ograniczenia

Bezpośredni odczyt HTTP i Chrome: home, kalkulator, kontakt, inwestorzy, ogrodzenia panelowe, poradnik, robots.txt, sitemap.xml i nieistniejący adres. Oględziny zrzutów desktop/mobile. Przegląd kodu formularzy, kalkulacji, zgód, analityki, metadanych i hostingu. Ponownie uruchomione testy: 15/15; check:seo przechodzi dla istniejącego lokalnego buildu (24 strony, 23 URL w mapie). To nie jest potwierdzenie wdrożenia tego buildu.

Nie przeprowadzono pentestu, audytu prawnego, testu na fizycznych telefonach ani pomiarów terenowych Core Web Vitals. Nie pobrano aktualnych raportów kont reklamowych, GA4 ani Search Console. Nie określono rzeczywistej konwersji, ROAS, pozycji Google ani wartości utraconej sprzedaży. Wnioski marketingowe to rekomendacje oparte na witrynie i projekcie. Starsze raporty są materiałem pomocniczym, nie dowodem obecnego stanu produkcji. Wstępny wykaz obrazów z naturalWidth=0 w JSON obejmuje również nienaladowane lazy images; nie interpretować go jako listy błędów 404.

## Wniosek zarządczy

Spójna wizualnie witryna i dobry fundament produktu, ale publiczna wersja jest starsza od projektu. Największe priorytety: publikacja poprawnej wersji, niezawodne przyjmowanie zapytań, uwiarygodnienie oferty i mierzenie sprzedaży. Kolejny redesign ma niższy priorytet.

## P0 — przed zwiększeniem ruchu

1. Produkcja zwraca X-Robots-Tag: noindex, nofollow i meta robots o tej samej wartości. Canonical wskazuje profence-lp.web.app. /sitemap.xml zwraca 404. Usunąć blokadę z docelowych stron produkcyjnych, wdrożyć canonical profence.pro i poprawną mapę. Lokalny projekt już zawiera odpowiednie mechanizmy; potrzebna publikacja i ponowna kontrola publicznych odpowiedzi. Samo index w HTML nie znosi noindex w nagłówku HTTP.
2. /ogrodzenia-panelowe zwraca 404, choć istnieje lokalnie i jest przewidziana jako strona reklamowa. Nie kierować reklamy na ten URL przed publikacją. HTTPS profence.pro działa w aktualnym sprawdzeniu; www.profence.pro zrywa połączenie TLS. Skonfigurować www z certyfikatem i przekierowaniem do domeny głównej.
3. Formularze kontaktu i kalkulatora otwierają mailto. Nie zapisują zapytania ani nie potwierdzają doręczenia. Wybór załącznika nie wysyła pliku. Zastąpić to obsługą po stronie serwera: walidacja, limit żądań, zapis zapytania, powiadomienie, potwierdzenie klientowi, obsługa błędu i ponowień, bezpieczne załączniki. Test odbioru zapytania i załącznika na rzeczywistej skrzynce.
4. inquiry_prepared i kliknięcie telefonu nie są pozyskanym leadem. Mierzyć przyjęcie zapytania, kwalifikację, ofertę i sprzedaż. Powiązać źródło pozyskania z rekordem zapytania; oddzielić mikrozdarzenia od konwersji głównej. Zgody na pomiar zachować.

## P1 — oferta i sprzedaż

- Wyjaśnić rolę ProFence, sprzedawcę SOFTWARE PARTNER oraz relację z marką/katalogiem MacroTech. Na stronie występują różne nazwy i e-mail sppro.io. Wyeksponować proste wyjaśnienie i kontakt w domenie marki.
- Dodać potwierdzone warunki gwarancji, orientacyjne terminy z warunkami dostępności, obszar dostawy, zakres montażu, specyfikacje i dokumenty produktu. Obecne odpowiedzi często odsyłają do indywidualnych ustaleń. Nie wymyślać terminów ani deklaracji producenta.
- Galeria produktu nie jest dowodem własnych realizacji. Dodać autentyczne realizacje, opinie z możliwością weryfikacji, zbliżenia, filmy i próbki. Gdy realizacji jeszcze nie ma, uczciwie pokazać produkt demonstracyjny i materiały producenta.
- Dodać 2–3 zatwierdzone przykłady cenowe z długością, wysokością, zakresem, podatkiem, dostawą i wyłączeniami. Nie publikować ceny minimalnej z transportu zbiorczego jako ceny bezwarunkowej.
- W B2B umożliwić przesłanie dokumentacji bez przechodzenia do ogólnego formularza: lokalizacja, termin, długość/etapy, plik, dane kontaktowe. Dodać karty techniczne i opis zakresu obsługi inwestycji.

## P1 — kalkulator

- Automatyczny szacunek obejmuje tylko pełny F-02, 160 cm. Pozostałe modele/wysokości wymagają oferty. Wyraźnie rozdzielić szybkie obliczenie tego wariantu od konfiguratora zapytania; docelowo rozszerzyć zatwierdzony cennik.
- W B2C wyeksponować brutto; netto pozostawić obok lub w trybie dla firm. Dziś największa kwota jest netto.
- Zachować transparentne rozróżnienie dostawy osobnej i łączonej; dodać konkretne warunki dostępności po ich potwierdzeniu.
- Uprościć pierwszy etap do wymiarów i modelu; bardziej szczegółowe opcje ujawniać później. Nazwy kolorów ujednolicić po polsku między home i kalkulatorem.
- Kod modelu cenowego zawiera koszty zakupu/importu i marżę oraz jest importowany przez skrypt przeglądarkowy. Jeśli te dane są poufne, kalkulację kosztową przenieść na serwer lub publikować wyłącznie cennik sprzedaży. Ukrycie pola w UI nie zabezpiecza danych w kodzie klienta.
- Przed użyciem cen w reklamach ponownie zatwierdzić koszty i marżę po marketingu: zapisany model bazuje na historycznych i szacunkowych danych oraz nie uwzględnia wszystkich kosztów firmy.

## P1/P2 — UX i UI

Zachować spójne kolory, zdjęcia kontekstowe, podział na modele i inwestorów, kontakt do konkretnej osoby, FAQ i kalkulator. W pierwszym ekranie główny przycisk zmienić na „Sprawdź cenę”, a „Zobacz modele” pozostawić jako alternatywę. Obecne przyciski „Zobacz ogrodzenia…” prowadzą do kalkulatora — etykieta powinna opisywać faktyczny cel.

Strona główna jest długa. Wcześniej pokazać modele, zakres ceny i dowody wiarygodności. Skrócić powtórzenia o dopasowaniu i wycenie; techniczne rozwinięcia przenieść na podstrony, zachowując istotne informacje przed zakupem. Na telefonie publiczny panel cookies zasłania dużą część pierwszego ekranu i CTA. Lokalny projekt zawiera już bardziej kompaktowy wariant — wdrożyć i sprawdzić, zachowując łatwe odrzucenie. Rozważyć dolny pasek „Wyceń / Zadzwoń” po zamknięciu panelu, bez zasłaniania treści.

## P2 — SEO i treści

Po odblokowaniu produkcji: Search Console, zgłoszenie mapy, kontrola indeksowania i kanonicznych adresów. Rozwinąć podstrony modeli, pełnych ogrodzeń i bram/furtek wyłącznie z odrębnymi informacjami produktowymi. Priorytet WPC/kompozyt i intencja ceny; szeroka fraza „ogrodzenia panelowe” wymaga wyraźnego rozróżnienia od stalowych 2D/3D. Nie tworzyć wielu prawie identycznych stron.

Poradnik powinien prowadzić z konkretnego problemu do odpowiedniego produktu i wyceny. Uzupełniać treści o własne zdjęcia, dokumentację producenta, przykłady i doświadczenie autora. Nie traktować kolejnych artykułów jako zamiennika brakujących specyfikacji i dowodów. Lokalne dane strukturalne, metadane i mapę już przygotowano; nie dublować wykonanych prac. Widoczności w Google/AI nie można obiecać.

## Reklamy i rentowność

Lokalna specyfikacja kampanii to plan, nie dowód jej aktywności. Najpierw działające URL i pomiar rzeczywistych zapytań. W małym budżecie skupić test na WPC i intencji zakupu/ceny. Ogólne panele traktować jako osobny, kontrolowany test. Reklama od pierwszego nagłówka ma wskazywać WPC. Oceniać wyszukiwane hasła i koszt kwalifikowanego leada, nie tylko kliknięcia. Dopasować stronę docelową do intencji. Nie uruchamiać remarketingu bez przygotowania pomiaru i odpowiednich zgód.

Raport sprzedaży: źródło → zapytanie → kwalifikacja → oferta → zamówienie → marża po reklamie i logistyce. Maksymalny koszt leada wyznaczać z oczekiwanego zysku na zamówieniu i odsetka zapytań kończących się sprzedażą. Nie ma danych pozwalających dziś podać wiarygodny docelowy CPL.

## IT i kontrola wydania

Automatycznie sprawdzać po publikacji: domenę i TLS, kody URL, canonical, robots w HTML i HTTP, mapę, zasoby oraz formularz. Dodać monitoring dostępności i błędów doręczania zapytań. Zmierzyć produkcyjny LCP, INP i CLS na mobile; istniejące testy RWD nie zastępują danych wydajności. Przeprowadzić kontrolę klawiatury, fokusu, błędów formularzy i kontrastu. Dokumentacja zgód i maskowanie danych są dobrym fundamentem; po wdrożeniu backendu uaktualnić informacje o faktycznych odbiorcach i przetwarzaniu danych.

## Kolejność

P0: wdrożenie i domeny → prawdziwe zapytania i pomiar.
P1: zatwierdzona oferta, dowody zaufania, kalkulator i krótsza ścieżka kontaktu.
P2: podstrony sprzedażowe, rozwój SEO i kontrolowane testy reklamowe.

Źródła zasad: https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag ; https://support.google.com/google-ads/answer/11459091 . Dowody odczytu produkcji: obserwacje-live.json. Wnioski dotyczą stanu w chwili audytu.
