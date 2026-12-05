# Przegląd interfejsu ProFence — 5 grudnia 2026

Zakres: 16 widoków ProFence, każdy przy szerokościach 320, 390, 768, 1101, 1440 i 1920 px (96 odczytów). Główna, inwestorzy, kontakt, kalkulator, indeks poradnika, siedem artykułów, polityka prywatności, cookies, regulamin, 404. Przegląd dotyczył układu i działania interfejsu, nie rozbudowy treści poradników ani oceny prawnej dokumentów.

Poprawki:
- Ikona uwagi w zakresie oferty inwestorskiej: 20 × 20 px, wyrównanie do początku tekstu zamiast rozciągania w kontenerze flex.
- Lista zakresu: jednoznaczny nagłówek o dopasowaniu do projektu i poprawna forma „Kolor i powierzchnia”.
- Powierzchnie na głównej: usunięty osobny padding pierwszego przycisku, jednolita wysokość i tekst Wybierz/Wybrano. Nazwa wariantu zachowana w etykiecie dostępności oraz nagłówku karty.
- Formularz inwestorski i jego skrypt usunięte; hero, checklista oraz końcowy CTA kierują na /kontakt.
- Ekran 404: nazwa i kolory ProFence, linki do kalkulatora, inwestorów i poradnika. Przygotowanie paczki strony zachowuje teraz gotowy stylowany 404 zamiast zastępować go surowym HTML.

Weryfikacja:
- Build przeszedł. Kontrola Astro/TypeScript: 0 błędów, 0 ostrzeżeń; jedna informacyjna sugestia w niezależnym skrypcie output/ui-ux-audit-2026-12-05/scan.mjs.
- 96 odczytów: brak poziomego przepełnienia dokumentu, zniekształconych proporcji widocznych ikon, niezaładowanych obrazów po pełnym załadowaniu, zerwanych kotwic i błędów JS.
- Wszystkie zebrane lokalne ścieżki linków zwróciły poprawną odpowiedź HTTP.
- Pięć przycisków powierzchni ma wysokość 52 px i wspólną dolną linię na desktopie; stan wyboru działa.
- Strona inwestorska nie zawiera formularza; końcowy CTA otwiera /kontakt.
- Obejrzano zrzuty desktopowe oraz mobilne próbki układu. To przegląd ekspercki i techniczny, nie gwarancja braku każdego możliwego błędu ani test na fizycznych urządzeniach.

Zmiany lokalne; nie wykonano publikacji. Wyniki szczegółowe: layout-checks.json.

## Unifikacja wspólnych elementów

- Wspólny nagłówek: 80 px desktop / 72 px mobile, stałe odstępy nawigacji, grubość i interlinia tekstu, jednakowy przycisk. Jasny i ciemny wariant różnią się kolorami, nie geometrią.
- Aktywna pozycja menu ma podkreślenie bez zmiany wysokości lub przesunięcia tekstu; usunięto lokalny wyjątek inwestorski.
- Menu mobilne ma jednolite odstępy, rozmiary i aktywne pozycje.
- Kalkulator korzysta z tej samej stopki co pozostałe strony; usunięto osobny wariant i jego CSS.
- Wspólny komponent Breadcrumb dla kalkulatora, kontaktu, poradnika i artykułów. Ujednolicone odstępy początku hero kalkulatora.
- CTA nagłówka na stronie inwestorów prowadzi na /kontakt.

Sprawdzenie 16 widoków przy 6 szerokościach (320–1920 px): identyczna geometria nagłówka, menu i stopki w obrębie każdej szerokości, jeden wspólny footer na stronę, bez poziomego przepełnienia. Szczegóły: unification-checks.json. Build i kontrola typów przeszły. Nie publikowano zmian.

## Kontrast CTA i zdjęcia bram — dodatkowa korekta

- Zastąpiono przezroczyste CTA na ciemnych sekcjach białym wypełnieniem i granatowym tekstem, również w hero i przy kontakcie z doradcą. Dodano dwukolorowy fokus wspólnych przycisków.
- Przyciemniono tekst karmelowych CTA bez zmiany koloru marki. Poprawiono kontrast małych nadtytułów na granacie, metadanych i spisu treści poradnika, opisów pomocniczych, numerów kroków oraz podpisów Maple/Gray.
- Wzmocniono obramowanie przycisku zmniejszania liczby furtek.
- Zdjęcia w sekcji bram i furtek: brak poziomego powiększenia i przesunięcia; object-fit:contain, pełny obraz, pole 4:3. Potwierdzone na desktopie i telefonie.
- Po zmianach skontrolowano 18 aktualnych widoków przy 390, 768 i 1440 px: brak przepełnienia dokumentu, uszkodzonych obrazów, kotwic i ścieżek wewnętrznych.
- Dodatkowo sprawdzono 62 widoczne CTA w stanie hover na 6 reprezentatywnych stronach przy 1440/390 px: kontrast tekstu co najmniej 4,5:1, brak uciętych etykiet i przesłaniania środka przycisku.
- Odczyt kontrastu CSS dotyczy jednolitych teł; numery na schematach SVG i teksty na zdjęciach wymagają oceny wizualnej, więc zostały wyłączone z automatycznej oceny kolorów. Nie jest to pełny audyt zgodności WCAG.
