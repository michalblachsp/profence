# Poprawki po audycie maili i PDF — 5 grudnia 2026

Wprowadzone lokalnie w kodzie; bez wdrożenia i bez wysyłania maili.

- Osobne tematy, nagłówki i działania dla kontaktu, szacunku, szacunku bez bramy oraz konfiguracji bez ceny.
- Kwota brutto i wyłączenia na początku maila i PDF; brama poza sumą oznaczona również w tabeli.
- Wspólne komunikaty statusu; HTML i text/plain korzystają z tych samych treści.
- Informacja o PDF w formie wiersza załącznika, bez pozornego przycisku pobierania.
- Wyraźny następny krok: odpowiedź z prośbą o ofertę; bez nieuzgodnionych obietnic terminu odpowiedzi.
- Osobno preferencje koloru, powierzchni i podłoża, z wyjaśnieniem ich związku z automatycznym obliczeniem.
- Ciemniejsze szarości, białe teksty hero, stały układ tabel maila i łamanie długich wartości.
- Jeden numer PF widoczny dla klienta; temat wiadomości operacyjnej zawiera status i numer.
- PDF z większym tekstem, średnią ceną netto za m/szt., mierzonymi blokami i rezerwą na nagłówek oraz stopkę.
- Krótkie odcinki na stronie głównej; nagłówek i numer na wszystkich stronach długiego opisu.
- Manual PDF bez pozornej tabeli cen i bez pola ważności nieistniejącej oferty.

## Weryfikacja

- Kompilacja TypeScript backendu poprawna.
- Testy backendu: 16/16 w końcowym przebiegu (repozytorium zawiera też równoległe zmiany dotyczące atrybucji).
- 36 kontroli układu Chrome: 6 wariantów × 3 szerokości (320/390/640) × zwykły render oraz Arial z ukrytymi obrazami. Brak poziomego przewijania. To symulacja fallbacku, nie natywny test klienta pocztowego.
- Wizualna kontrola PDF: szacunek bez bramy, manual, działka oraz długie opisy. Krótki wariant działki ma jedną stronę. Przypadek 170 linii ma pięć stron z powtarzanym nagłówkiem.
- Test regresji pilnuje jednej strony dla krótkich odcinków i podziału długiego opisu.
- `git diff --check` bez błędów.

Powtórzenie: `npm run test --prefix functions`, `node scripts/preview-inquiry-emails.mjs`, `node scripts/check-email-layout.mjs`.

Podglądy: `output/email/`, `output/pdf/`; zrzuty kontrolne: `output/email-fixes/`.

Nie zmieniano domeny nadawcy, fotografii opiekuna ani założeń cenowych. Opcjonalna ilustracja produktu wymaga zatwierdzonego materiału odpowiadającego konfiguracji. Nie przeprowadzano bieżącego testu w Outlook, Gmail, Apple Mail ani ich trybach ciemnych. Wdrożenie i test rzeczywistej poczty pozostają osobnym etapem.
