# ProFence — frazy i plan SEO

Stan: 5 grudnia 2026. Rynek: Polska. Obecna oferta: modułowe ogrodzenia WPC, furtki i bramy. Nie zakładamy sprzedaży stalowych paneli 2D/3D ani samych sztachet bez potwierdzenia oferty.

## Wniosek

„Ogrodzenia panelowe” — 74 000 średnich wyszukiwań miesięcznie w Senuto — to główny cel zasięgowy. Dla obecnej oferty głównym celem sprzedażowym pozostają frazy kompozytowe oraz pełne panele. Ogólna fraza panelowa ma inną, często stalową intencję: w sprawdzonych wynikach są oferty drucianych paneli 2D/3D. Nie należy przemianowywać całej strony WPC wyłącznie na „ogrodzenia panelowe” ani obiecywać tanich stalowych paneli.

Proponowane H1 strony głównej: **Panelowe ogrodzenia kompozytowe WPC**. Proponowany title: **Ogrodzenia kompozytowe WPC — panele, furtki i bramy | ProFence**. To propozycje, nie wdrożone zmiany.

## Metoda i ograniczenia

- Senuto: country_id=1 (baza obsługiwana przez badanie słów kluczowych), 11 fraz startowych; raporty get_keywords narrow oraz get_questions. Łącznie 471 unikalnych fraz w pobranych wierszach. Nie jest to pełna baza wszystkich fraz branży. Duże raporty panelowe pobrano do 100 wierszy na frazę startową.
- Podane wolumeny pochodzą z wierszy odpowiadających dokładnie zapisanym frazom. Sugerowane przez narzędzie frazy nie są traktowane jako wolumen innej frazy startowej.
- Narzędzie get_keyword_statistics nie zostało użyte: limit konta był wyczerpany (0 dostępnych, reset raportowany za 120 godzin). Dostępna była osobna pula bazy słów kluczowych.
- Jedno połączenie Senuto wymagało ponownej autoryzacji; drugie dostępne połączenie działało i z niego pochodzą dane.
- Wolumen jest estymacją średnich miesięcznych wyszukiwań, nie prognozą wejść ani liczbą unikalnych kupujących. Nie sumować odmian, synonimów i liczby pojedynczej/mnogiej jako niezależnego rynku.
- Odczyt nie zawiera jednoznacznej daty aktualizacji każdego wolumenu. Data raportu to data pobrania. Seria trendów zawiera 12 wartości bez jawnych etykiet roku/miesiąca; nie przypisujemy jej do konkretnych miesięcy 2026.
- Search Console ProFence nie występuje w podłączonych źródłach Windsor. Brak danych o rzeczywistych zapytaniach, kliknięciach i CTR tej strony. Dostępne konto Google Ads to SPP; nie używano jego wyświetleń reklam jako wolumenów całego rynku. Nie przeprowadzono dodatkowej weryfikacji w Planerze słów kluczowych.
- Sprawdzono publiczne wyniki wyszukiwania dla głównych grup. Nie jest to kontrolowany pomiar pozycji TOP10 Google dla określonej lokalizacji i urządzenia.
- Priorytet wynika z dopasowania produktu, intencji i wolumenu. Nie jest oceną trudności SEO; konkurencja reklamowa/CPC nie zastępuje SEO difficulty. Brak podstaw do obietnic pozycji lub liczby leadów.

## Docelowa architektura

| Adres / obszar | Główna grupa | Rola |
|---|---|---|
| `/` | ogrodzenie kompozytowe; ogrodzenia kompozytowe; ogrodzenia z desek kompozytowych; ogrodzenia panelowe kompozytowe; panele ogrodzeniowe kompozytowe; ogrodzenia WPC | Główna strona sprzedażowa WPC. Jedna strona obsługuje odmiany i synonimy. |
| `/ogrodzenia-panelowe` — plan | ogrodzenia panelowe; ogrodzenie panelowe; ogrodzenia panelowe nowoczesne | Strona wyboru systemu: stalowe 2D/3D a pełne kompozytowe. Jasno pokazuje, co sprzedajemy. Jeśli oferta obejmie stalowe panele, rozwijamy prawdziwą kategorię z produktami i cenami. |
| `/ogrodzenia-panelowe-pelne` — plan | ogrodzenia panelowe pełne; ogrodzenia pełne; panel ogrodzeniowy pełny | Osobna intencja prywatności: zdjęcia, układy, wysokości, zakres cen, montaż, kalkulator. Doprecyzowanie WPC, ponieważ wyniki obejmują też ogrodzenia budowlane i blaszane. |
| `/kalkulator` | ogrodzenie kompozytowe cena; ogrodzenia kompozytowe cena; ogrodzenia modułowe cena; kalkulator ogrodzenia modułowego | Cena i zapytanie. Oprócz narzędzia potrzebne przykłady konfiguracji, co obejmuje cena, co jest dodatkowe. Obecne testowe ceny trzeba zatwierdzić przed komunikacją jako oferta. |
| `/furtki-i-bramy` — plan | brama z deski kompozytowej; bramy kompozytowe; furtka z deski kompozytowej; brama przesuwna z deski kompozytowej | Wspólna kategoria na start. Osobne URL bramy/furtki dopiero przy szerszej treści i ofercie. |
| `/sztachety-kompozytowe` — warunkowo | sztachety kompozytowe; sztachety kompozytowe pionowe; sztachety kompozytowe cena | Priorytet, jeśli sprzedajemy takie elementy osobno. W przeciwnym razie treść o kompletnym ogrodzeniu pionowym z wyjaśnieniem zakresu zakupu. |
| `/dla-inwestorow` | ogrodzenia dla deweloperów; ogrodzenia osiedli; ogrodzenia ogródków lokatorskich | Strona B2B i konwersji; tych fraz nie zweryfikowano liczbowo. Nie dopisujemy fikcyjnego wolumenu. |
| `/poradnik/*` | pytania, wady, montaż, porównania | Artykuły odpowiadają na pytanie i prowadzą do właściwej kategorii/kalkulatora. |

„Ogrodzenia modułowe” (1 300) i „ogrodzenia drewnopodobne” (480) początkowo jako grupy wspierające stronę główną i odpowiednie sekcje. Nie budować od razu kolejnych prawie identycznych landingów. Wyniki obu grup obejmują wiele materiałów.

## Kolejność wdrożeń

1. Ustalić docelową domenę, zatwierdzić ofertę i ceny. Zdjąć noindex na docelowej produkcji oraz zweryfikować canonical i sitemap. Firebase obecnie wysyła X-Robots-Tag: noindex, nofollow; Layout domyślnie również wyłącza indeksację. W ramach analizy niczego nie zmieniono.
2. Strona główna WPC: H1/title, jasna oferta, linki do pełnych paneli, kalkulatora, bram, poradnika; prawdziwe zdjęcia i specyfikacje.
3. Strona ogrodzeń panelowych pełnych i kompletna podstrona bram/furtek.
4. Strona ogólna panelowa: uczciwe porównanie/wybór. Przy rozszerzeniu oferty o stalowe 2D/3D — realna kategoria sprzedażowa.
5. Kategoria sztachet/desek, jeśli potwierdzimy ich samodzielną sprzedaż.
6. Artykuły montażowe i o wadach; następnie pomoc w wyborze koloru, powierzchni i sposobu osadzenia.
7. Podłączyć Search Console docelowej domeny, mierzyć zapytania ofertowe, telefon, e-mail i zakończenie konfiguracji. Ocenić widoczność oraz konwersję poszczególnych grup po uzyskaniu danych.

## Pierwsze tematy poradnika

| Fraza z Senuto | Śr. mies. | Proponowany tekst |
|---|---:|---|
| jak zrobić ogrodzenie z deski kompozytowej | 140 | Jak zamontować ogrodzenie kompozytowe: elementy systemu, beton i grunt |
| ogrodzenia kompozytowe wady | 90 | Ogrodzenia kompozytowe — zalety, wady i ograniczenia przed zakupem |
| ogrodzenia kompozytowe opinie | 50 | Jak ocenić ogrodzenie kompozytowe przed zakupem — próbka, profil, pielęgnacja. Bez fikcyjnych opinii klientów. |
| czy deska kompozytowa nadaje się na ogrodzenie | 20 | Jakie profile WPC nadają się na ogrodzenie? |
| ogrodzenie kompozytowe montaż | 20 | Temat obsługiwany wspólnie z głównym poradnikiem montażu; nie drugi duplikat. |
| czym zasłonić ogrodzenie panelowe | 320 | Taśmy, osłony czy pełne ogrodzenie? Porównanie rozwiązań dla prywatności. Nie sugerować, że nasze WPC można zamocować do dowolnej siatki bez sprawdzenia konstrukcji. |
| pełne ogrodzenie od sąsiada | 90 | Jak uzyskać prywatność przy granicy działki? Wątki prawne wymagają osobnej weryfikacji. |

Istniejący artykuł „Kompozyt czy lite drewno” zachować jako wsparcie decyzji. Nie podano tu zmierzonego wolumenu dokładnego tytułu.

## Google Ads jako test intencji

Na start oddzielne grupy: WPC/kompozyt, pełne panele, bramy/furtki. Fraza ogólna „ogrodzenia panelowe” powinna mieć własną grupę i treść reklamy od razu wskazującą WPC; oceniać koszt kwalifikowanego zapytania, nie sam CTR. Przy ofercie tylko WPC sprawdzać zapytania o 2D, 3D, drut fi4/fi5, siatkę, używane, oddam za darmo, akcesoria do siatki — kandydaci do wykluczeń. Nie uruchomiono ani nie zmieniono kampanii.

## Sezonowość

W dostarczonej 12-punktowej serii Senuto: ogrodzenia panelowe 33 100–110 000; ogrodzenie kompozytowe 390–2 400; sztachety kompozytowe 880–3 600. Wskazuje to na istotną zmienność popytu. Bez etykiet okresów nie podajemy konkretnego roku ani procentu wzrostu rok do roku. Strategii nie opierać na jednym miesiącu.

## Źródła intencji

- https://ogrodzeniapanelowe.pl/ogrodzenia-panelowe — oferta paneli 2D/3D.
- https://eurofance.pl/ogrodzenia-panelowe/ — stalowe panele, średnice drutu i podmurówki.
- https://sklep.hartika.com/kategoria-produktu/ogrodzenia-kompozytowe/panele-ogrodzeniowe/ — panele WPC jako odrębna oferta.
- https://www.winfloor.pl/wp-content/uploads/2024/09/WINFLOOR-KATALOG-2024-PL.pdf — nazewnictwo panelowych systemów WPC.
- https://www.promen.com.pl/ogrodzenia/ogrodzenia-pelne/ — pełne panele również w kontekście innych systemów niż WPC.
- https://marciniakogrodzenia.pl/kategorie/modulowe/ — modułowe systemy stalowe, potwierdzające wieloznaczność terminu.

Liczby: Senuto MCP, odczyt 2026-12-05, plik senuto-raw.json. Frazy priorytetowe: priorytety.csv. Pełne pobrane wiersze po deduplikacji: frazy-senuto.csv.
