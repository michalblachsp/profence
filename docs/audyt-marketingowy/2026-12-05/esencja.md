# ProFence — esencja audytu

Data: 5 grudnia 2026.

ProFence ma dobrą bazę wizualną, ale największe problemy dotyczą publikacji strony, pozyskiwania zapytań i konkretności oferty. Kolejny redesign nie jest priorytetem. Publiczna wersja jest starsza niż projekt lokalny — część poprawek przygotowano, lecz nie wdrożono.

## Najpilniejsze problemy

| Priorytet | Obserwacja | Działanie |
|---|---|---|
| Krytyczny | Publiczne strony mają noindex, nofollow w HTML i nagłówku HTTP. | Usunąć blokadę indeksowania z produkcji; poprawienie samego HTML nie wystarczy. |
| Krytyczny | Canonical wskazuje profence-lp.web.app, a sitemap.xml zwraca 404. | Opublikować aktualną konfigurację SEO dla profence.pro i działającą mapę. |
| Krytyczny | Formularze otwierają program pocztowy, ale nie wysyłają zapytania. | Wdrożyć zapis i wysyłkę formularza, potwierdzenie oraz obsługę błędów. |
| Wysoki | Wybrany w kalkulatorze załącznik nie jest przesyłany. | Dodać działający upload; do tego czasu usunąć pozorną funkcję dodawania plików. |
| Wysoki | /ogrodzenia-panelowe zwraca 404, choć jest planowana jako strona reklamowa. | Opublikować i sprawdzić przed kierowaniem reklam. |
| Wysoki | www.profence.pro zrywa połączenie TLS. | Poprawić certyfikat i przekierowanie na domenę główną. |

## Sprzedaż i wiarygodność

Klient powinien szybko dowiedzieć się, ile zapłaci, kiedy otrzyma produkt, kto go zamontuje, jaka jest gwarancja i dlaczego zaufać firmie. Obecnie wiele odpowiedzi sprowadza się do ustaleń przy wycenie.

Dodać:

- 2–3 zatwierdzone przykładowe wyceny z wymiarami, ceną brutto, dostawą i zakresem.
- Potwierdzone warunki gwarancji, dostępności, dostawy i montażu.
- Specyfikacje produktów i dokumenty producenta.
- Prawdziwe realizacje, opinie oraz zdjęcia detali; materiały katalogowe oznaczać jako katalogowe.
- Możliwość zamówienia próbki, jeśli firma może ją obsłużyć.
- Proste wyjaśnienie relacji ProFence — SOFTWARE PARTNER — MacroTech i kontakt w domenie marki. Obecny e-mail sppro.io może utrudniać rozpoznanie sprzedawcy.

## Kalkulator

Automatyczna cena dotyczy tylko pełnego F-02 o wysokości 160 cm. Po wybraniu modelu mieszanego wynik zmienia się na „Wycena indywidualna”. Ograniczenie jest opisane, lecz powinno być widoczne przed rozpoczęciem konfiguracji.

Zmienić:

- Wyeksponować brutto dla klientów prywatnych, netto obok.
- Rozdzielić obliczenie ceny F-02 od konfiguracji innych wariantów do indywidualnej oferty.
- Pierwszy etap uprościć do wymiarów i modelu, szczegóły pokazywać później.
- Ujednolicić polskie nazwy kolorów między stroną i kalkulatorem.
- Wyraźnie pokazać koszt i warunki dostawy osobnej oraz łączonej.

Model kalkulacji importowany przez kod przeglądarkowy zawiera koszty zakupu/importu i marżę. Jeśli to informacje poufne, przenieść obliczenia na serwer lub korzystać z publicznego cennika sprzedaży.

## UI/UX

Zachować spójną kolorystykę, zdjęcia kontekstowe i charakter marki. Nie ma potrzeby rozpoczynać projektu od nowa.

- Pierwszy ekran: główne CTA „Sprawdź cenę”, drugie „Zobacz modele”.
- Przyciski „Zobacz ogrodzenia…” prowadzące do kalkulatora zmienić na „Wyceń ten model”.
- Wcześniej pokazać modele, przykładowe ceny i dowody wiarygodności.
- Skrócić powtórzenia i przenieść rozwinięcia techniczne na podstrony. Home przy szerokości 390 px ma około 20,7 tys. pikseli wysokości.
- Wdrożyć bardziej kompaktowy panel cookies przygotowany lokalnie; publiczny zasłania dużą część pierwszego ekranu.
- Na stronie dla inwestorów umożliwić bezpośrednie przesłanie projektu.

W sprawdzonych widokach mobilnych home, poradnika i kalkulatora nie stwierdzono poziomego przepełnienia ani brakujących obrazów po ich załadowaniu.

## SEO i reklamy

- Skupić SEO na WPC, kompozycie, prywatności i cenie. Ogólne „ogrodzenia panelowe” mogą przyciągać osoby szukające innego produktu.
- Rozwijać podstrony modeli, bram i furtek z konkretnymi informacjami, zamiast mnożyć podobne artykuły.
- Po publikacji sprawdzić indeksowanie w Search Console.
- Dopasować stronę docelową reklam do intencji klienta.
- Otwarcie poczty i kliknięcie telefonu traktować jako mikrozdarzenia, nie potwierdzone leady.
- Mierzyć: zapytanie → kwalifikacja → oferta → zamówienie → marża po reklamie i logistyce.

## Kolejność prac

1. Poprawna publikacja, indeksowanie i domeny.
2. Działające formularze, załączniki i pomiar rzeczywistych zapytań.
3. Konkrety oferty i wiarygodność.
4. Kalkulator i krótsza ścieżka zakupu.
5. Rozwój SEO i kontrolowane testy reklamowe.

## Zakres weryfikacji

Sprawdzono publiczną stronę, wybrane widoki mobilne, kluczowe ścieżki oraz kod projektu. Lokalne testy przeszły 15/15, a kontrola SEO istniejącego lokalnego buildu jest poprawna. Nie potwierdza to stanu produkcji. Nie analizowano aktualnych wyników GA4/Ads ani terenowych Core Web Vitals; nie wyznaczono ROAS, konwersji ani rzeczywistej szybkości dla użytkowników. Audyt nie jest pentestem ani opinią prawną. Wnioski dotyczą stanu w chwili badania.

Pełny raport: [raport.md](raport.md). Odczyty produkcji: [obserwacje-live.json](obserwacje-live.json).

Źródła:

- https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag
- https://support.google.com/google-ads/answer/11459091?hl=en
