# Weryfikacja wdrożenia — 5 grudnia 2026

- `npm run check`: 115 plików, 0 błędów, 0 ostrzeżeń.
- `node --test tests/profence-analytics.test.mjs`: 4 testy przechodzą; brak skryptów przed wyborem, akceptacja/odmowa, osobne kategorie, wycofanie, wygasłe i obce wersje zgód, wykluczenie hostów testowych, ograniczenie parametrów.
- Build Astro i publikacja Firebase Hosting projektu profence-lp zakończone powodzeniem.
- Kontrola w Chrome na opublikowanej stronie: przed wyborem brak skryptów GA4/Clarity w DOM; po jednym kliknięciu „Akceptuję analitykę” skrypty obu dostawców załadowane; po „Odrzucam” i przeładowaniu ponownie brak obu skryptów.
- Publiczna polityka prywatności dostępna przez stopkę; dane spółki i wersja dokumentu widoczne.
- GA4: retencja zdarzeń 2 miesiące; retencja użytkowników zmieniona z 14 na 2 miesiące, automatyczny reset po aktywności wyłączony i zapisany. Panel informuje o zastosowaniu zmian po 24 godzinach.
- Wcześniejsza weryfikacja integracji: GA4 realtime zarejestrował użytkownika/odsłonę, Clarity pokazało użytkownika online. Obecne testy nie stanowią dowodu dostarczenia każdego nowego zdarzenia do raportów historycznych.
- Dowody wizualne: output/analytics-verification/consent-live.jpg, ga4-retention.jpg, ga4-live.jpg.

Ograniczenia: testy nie audytują wewnętrznych systemów dostawców ani rzeczywistej realizacji procedur w spółce. Nie potwierdzono indywidualnych umów kont pocztowych i chmurowych. Zgody są zapisane lokalnie, bez centralnego rejestru. Wysyłka zapytań następuje w programie pocztowym, więc zdarzenie inquiry_prepared nie potwierdza wysłania wiadomości. Wewnętrzne dokumenty pozostają poza hostingiem.
