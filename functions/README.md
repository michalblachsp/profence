# Powiadomienia ProFence

Backend adaptuje wzorzec trwałej kolejki i osobnych stanów dostarczenia z `usterka/UsterkaLP/functions/contactStore.ts`. Nie kopiuje CRM, rezerwacji demonstracji ani danych klientów Usterki.

- `submitInquiry`: POST `/api/inquiry`; walidacja, limity, idempotencja, trwały zapis. HTTP 202 oznacza zapis, nie dostarczenie poczty.
- `sendInquiryEmails`: co minutę wysyła do `m.blach@sppro.io`, następnie potwierdzenie klientowi. Do 12 prób z rosnącą przerwą; po wyczerpaniu `state=failed` i log `inquiry_delivery_failed` wymagają interwencji. Aby wznowić po naprawie SMTP, ustaw w dokumencie `state=pending`, `attempts=0`, `nextAttempt=0`; zachowaj flagi dostarczenia.
- `cleanupInquiries`: codziennie usuwa roboczą kolejkę z treścią załączników po 30 dniach, archiwum `leads` i `leadConversions` po 365 dniach oraz liczniki po 24 h. Kopie w skrzynkach podlegają zasadom retencji korespondencji.

Dane: dedykowana baza `profence-inquiries` w `profence-lp`, Enterprise Native, lokalizacja `europe-west1`. Wyszukiwanie kolejki używa Firestore Pipelines. Reguły odmawiają wszelkiego dostępu z przeglądarki; Admin SDK działa przez IAM. Żadne dane zgłoszeń ani sekrety nie trafiają do logów i analityki. `generate_lead` jest wysyłane wyłącznie po odpowiedzi potwierdzającej zapis i po zgodzie na analitykę.

Kalkulator używa wspólnego `src/data/fence-pricing.ts`: build kopiuje źródło do paczki funkcji. Backend ignoruje ceny przesłane przez przeglądarkę. Potwierdzenia wyraźnie odróżniają szacunek, cenę częściową bez bramy oraz indywidualną wycenę.

Załączniki: do 3 plików JPG/PNG/WebP/PDF, łącznie 500 KB, podpisy plików sprawdzane na serwerze. Limit utrzymuje cały dokument wraz z base64 poniżej 1 MiB. Pliki otrzymuje tylko obsługa. Większe dokumenty klient dosyła w odpowiedzi na potwierdzenie.

## Stan wdrożenia — 2026-12-05

Wdrożono wszystkie trzy funkcje i Hosting. Baza `profence-inquiries` działa w `europe-west1` w trybie Enterprise Native; reguły są wdrożone. SMTP uwierzytelnia się poprawnie. Nadawca: `ProFence <contact@spprofessionals.io>`, odpowiedzi: `m.blach@sppro.io`. Sekrety skopiowano do projektu ProFence z konfiguracji UsterkaLP.

Zweryfikowano: 10 testów backendu, 19 testów witryny, Astro/TypeScript, build i SEO, oba formularze przy 390/1440 px, rzeczywiste transakcje i zapytania kolejki w Firestore oraz endpoint na domenie (202 przy ponowieniu zapisanego zgłoszenia, 409 przy konflikcie, 400 walidacja, 403 origin). Dane testowe usunięto. Nie wysyłano prawdziwych maili; doręczenie do skrzynki pozostaje do sprawdzenia przy pierwszym rzeczywistym zgłoszeniu.

Konto wykonawcze ma role `logging.logWriter`, `artifactregistry.writer`, `storage.objectViewer` potrzebne do buildów oraz `datastore.user` do bazy. Sekrety mają osobne nadane uprawnienia. Skrypt `gcp-build` jest pusty: Cloud Build używa JavaScript wygenerowanego przez predeploy, bez odwołań do katalogów poza paczką funkcji.

## Konfiguracja i kolejne wdrożenia

1. Potwierdź lokalizację nowej bazy przed utworzeniem. Włącz API Firestore i utwórz bazę Enterprise Native `profence-inquiries` w `europe-west1`.
2. W projekcie `profence-lp` ustaw sekrety: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE`, `CONTACT_FROM_EMAIL`. Korzystaj z Secret Manager; nie zapisuj haseł w repo. Nadawca musi być autoryzowany przez serwer SMTP. Po zmianie sekretu ponownie wdróż korzystające z niego funkcje.
3. `npm ci --prefix functions && npm run test --prefix functions`
4. `npm run check && npm test && npm run prepare:hosting`
5. Wdróż reguły i funkcje, następnie Hosting z rewrite `/api/inquiry`. Nie publikuj samego frontendu bez działającej funkcji i bazy.

Przykład wdrożenia po konfiguracji:

```sh
npx -y firebase-tools@latest deploy --project profence-lp --only firestore,functions:profence-inquiries
npx -y firebase-tools@latest deploy --project profence-lp --only hosting
```

SMTP używa gwarancji co najmniej jednej próby dostarczenia: awaria procesu po zaakceptowaniu maila przez SMTP, a przed zapisem flagi może spowodować duplikat. Stały Message-ID pomaga odbiorcom, ale nie gwarantuje deduplikacji. Limity (5 zgłoszeń/IP/godz., 5/adres/godz., 100 łącznie/godz.) działają transakcyjnie pomiędzy instancjami. CORS i honeypot nie zastępują CAPTCHA; przy spamie dodaj mechanizm challenge. IP jest używane do limitu jako HMAC, bez zapisu jawnego adresu. Hosting/proxy może agregować IP; limit globalny i adresowy nadal ogranicza wysyłkę.

Testy nie wysyłają prawdziwej poczty. Test dostarczenia do skrzynki wykonuj dopiero z uzgodnionym adresem odbiorcy. Lokalne pliki `.secret.local` muszą pozostać poza Gitem.

## Wymiary prostokątnej działki

Oba formularze oferują `lengthMode=direct|plot`. W trybie `plot` klient podaje `plotLength` i `plotWidth` w metrach; przeglądarka i backend liczą `2*(a+b)`. Kalkulator przyjmuje cztery odcinki `a;b;a;b`, zaokrąglając moduły osobno. Obwód jest szacowany bez odejmowania otworów na furtki i bramy; informacja jest widoczna przy formularzu i w mailu. Wymiary i wyliczony obwód są zapisane ze zgłoszeniem. Starsze formularze bez `lengthMode` pozostają obsługiwane.

## Szablony maili i PDF (2026-12-05, zmiana lokalna)

- Formularz kontaktowy: projekt Figma `19:3691`; kalkulator: `19:3817`; PDF A4: `19:3982` w pliku ProFence.
- `email-template.ts` buduje responsywny HTML oparty o tabele i style inline. Manrope ma fallback Arial. Podglądowe nagłówki „Od / Temat / Podgląd” z Figmy są odpowiednio metadanymi maila i ukrytym preheaderem, nie częścią jego treści.
- `quote.ts` współdzieli obliczenia i oznaczenia stanów. Kwoty w HTML, tekście i PDF wynikają z serwerowego `estimateFence`; brak automatycznej wyceny nie daje zerowej ceny, a brama pozostaje poza sumą.
- `quote-pdf.ts` generuje PDF w pamięci przez PDFKit, z osadzonym Manrope i polskimi znakami. Numer wynika z identyfikatora zgłoszenia, data z zapisanego `createdAt` (Europe/Warsaw), również przy ponowieniu dostarczenia. Długie opisy i odcinki trafiają na kolejne strony.
- `mail-attachments.ts` dodaje PDF do maila obsługi i klienta z kalkulatora. Oryginalne pliki formularza nadal otrzymuje tylko obsługa. Grafiki klienta są osadzone jako CID z buforów, zgodnie z `disableFileAccess` i `disableUrlAccess` transportu.
- PDF jest prywatnym załącznikiem; etykieta w mailu wskazuje załączony plik zamiast pozorować publiczny link pobierania. Nie powstaje publiczna kopia dokumentu ani dodatkowy endpoint.
- Dane niezbierane przez aktualne formularze (imię, firma, termin) nie są wymyślane. Ważność, płatność i warunki dostawy pozostają do potwierdzenia. Używamy domeny `profence.pro` i danych firmy z istniejącego regulaminu. Szacunek nie jest ofertą wiążącą ani zamówieniem.

Podgląd na syntetycznych danych (bez SMTP):

```sh
npm run test --prefix functions
node scripts/preview-inquiry-emails.mjs
```

Wyniki: `output/email/*.html` i `output/pdf/*.pdf` (poza Gitem). Zweryfikowano HTML przy 390/800 px, wszystkie grafiki CID, składanie MIME z PDF, stany manual/partial, render PDF i polskie znaki. Nie wykonywano rzeczywistej wysyłki ani testów w aplikacjach Gmail/Outlook. Aby uruchomić nowe szablony produkcyjnie, konieczne jest wdrożenie funkcji.


## Archiwum zgłoszeń i wycen w Firestore

Nowe zgłoszenie tworzy atomowo `inquiries/{id}`, `leads/{id}` i `leadConversions/{id}` przed odpowiedzią HTTP 202. `id` to SHA-256 requestId. Ponowienie tego samego żądania nie tworzy drugiego leada; nowy formularz tworzy osobny zapis nawet dla tego samego adresu klienta. Reguły pozostają zamknięte; dostęp przez uprawnienia projektu Firebase.

`leads` zastępuje na razie prosty rejestr CRM: `customer` (email, telefon, kod pocztowy), `fields` (wszystkie zwalidowane dane formularza), `formId`, `stage=new`, daty serwerowe w milisekundach Unix (`createdAt`, `updatedAt`, `expiresAt`), metadane plików (nazwa, MIME, bajty, SHA-256). Treść plików pozostaje wyłącznie w 30-dniowej kolejce.

`quote` zawiera numer, datę wygenerowania szacunku, PLN, VAT, pełny wynik (także manual/partial), zakres i kopię założeń cennika z hashem. Ten sam wynik zapisany w `payload.quoteSnapshot` zasila email oraz PDF, również po aktualizacji cennika i przy ponowieniu. Formularz kontaktowy ma `quote=null`; nie wymyślamy ceny ani danych klienta, których nie podał. Snapshot z przeglądarki jest ignorowany.

`source` zawiera dozwolony origin, ścieżkę bez query/hash i atrybucję kampanii po zgodzie na analitykę. Brak zgody nie blokuje zapisu zgłoszenia. Nie zbieramy dodatkowo jawnych IP, cookies ani fingerprintu urządzenia; pole `fingerprint` oznacza wyłącznie hash treści formularza do idempotencji.

`delivery` przechowuje stan, liczbę prób, osobne znaczniki czasu wysyłki do obsługi/klienta, stałe Message-ID i datę zakończenia. Status sent oznacza akceptację przez SMTP, nie potwierdzenie odczytu ani doręczenia do skrzynki. Stan archiwum i kolejki aktualizuje jedna transakcja. Archiwum obejmuje nowe zgłoszenia po wdrożeniu; starych wycen nie rekonstruujemy z dzisiejszych cen.
