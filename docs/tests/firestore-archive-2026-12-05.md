# Archiwum zgłoszeń i wycen — 2026-12-05

Baza: `profence-lp / profence-inquiries`, Enterprise Native, europe-west1 (potwierdzono przez Firebase API).

Dodano archiwum `leads/{sha256(requestId)}` z danymi klienta, polami formularza, metadanymi plików, snapshotem wyceny i cennika, źródłem oraz datami/statusami SMTP. Atomowy zapis wraz z kolejką i konwersją poprzedza HTTP 202. Retencja archiwum 365 dni, kolejki i treści plików 30 dni. Archiwizacja obejmuje nowe zgłoszenia po wdrożeniu.

Sprawdzenia:

- 19 testów backendu, w tym 3 nowe testy archiwum: zamrożenie cen, ignorowanie snapshotu z klienta, deduplikacja po usunięciu kolejki, ponowienie tylko niedostarczonego odbiorcy, blokada nieprawidłowego lease, metadane plików i bezpieczna ścieżka.
- 23 testy witryny; Astro/TypeScript bez błędów; produkcyjny build i kontrola SEO poprawne.
- `node functions/scripts/verify-archive.mjs`: rzeczywista baza Firestore, odizolowana ścieżka `archiveVerification/{uuid}`; równoległa akceptacja tego samego requestId, snapshot ceny i scalane checkpointy dostarczenia. Test zakończony poprawnie, dane testowe usunięte. Callback SMTP zastąpiony atrapą; żadnych maili testowych.
- Skrypt weryfikacyjny korzysta z istniejącego logowania Firebase CLI i globalnie zainstalowanego `firebase-tools`; token pozostaje w pamięci, nie jest wypisywany ani zapisywany w pliku.

Status `sent` oznacza akceptację przez SMTP. Nie oznacza odczytu ani potwierdzonego doręczenia do skrzynki. Zachowano istniejący mechanizm co najmniej jednej próby; awaria pomiędzy SMTP a checkpointem nadal może wywołać duplikat z tym samym Message-ID.

Wdrożenie `functions,hosting` zakończone sukcesem (Firebase job `1796470420397`, Hosting `0a20f48da35a80f4`). Potwierdzono wszystkie trzy funkcje w stanie ACTIVE, rewizje `cleanupinquiries-00007-nop`, `sendinquiryemails-00007-tiz`, `submitinquiry-00007-bap`. Na domenie produkcyjnej potwierdzono nową informację o archiwum w polityce HTML i TXT oraz HTTP 400 dla niepoprawnego zgłoszenia (bez maili).

## Weryfikacja zamknięcia bazy

Sprawdzono aktywny release `projects/profence-lp/releases/cloud.firestore/profence-inquiries` przez Firebase Rules API. Wdrożone reguły zawierają globalne `allow read, write: if false` dla wszystkich dokumentów, w tym `leads`. W polityce IAM projektu brak powiązań dla `allUsers` i `allAuthenticatedUsers`.

Rzeczywiste żądania REST bez uwierzytelnienia: odczyt kolekcji `leads`, `inquiries`, `leadConversions` → HTTP 403; próba zapisu syntetycznego dokumentu w `securityVerification` → HTTP 403. Dokument testowy nie powstał. Zapis formularzy pozostaje przez backend Cloud Functions z uprawnieniami IAM. Utrzymywać deny-all dla klientów; nie otwierać reguł przy dodawaniu kolejnych kolekcji.
