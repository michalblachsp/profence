## Aktualizacja kontraktu CRM (9 listopada 2026)

Poprzednia poprawka z PR #10 została wdrożona na Firebase (funkcje i hosting).
Poniższa adaptacja nowego kontraktu jest przygotowana w kodzie; wymaga osobnego wdrożenia.

Aktualny endpoint obsługuje POST z x-api-key (sekret landingu nadal CRM_API_KEY).
Nie wymaga protokołu v2, OPTIONS ani migracji SQL z katalogu integrations/crm.
Materiały v2 poniżej są historyczną propozycją, nie instrukcją wdrożenia obecnego CRM.

- Kontakt trafia z trwałej kolejki do istniejącego endpointu bez flagi CRM_CAPTURE_V2_ENABLED.
- Potwierdzone demo przekazuje demo_date i demo_time w Europe/Warsaw, consultant
  z organizatora kalendarza (m.czepiela@sppro.io) oraz dostępny meet_link.
- Sam wybór tematu „demo” w formularzu kontaktowym nie tworzy rezerwacji.
- 201 success/id i 200 success/id/duplicate/deal_id kończą synchronizację.
- Lease i zapis potwierdzenia zapobiegają równoległej wysyłce tego samego rekordu.
- Limit 429 pozwala ponowić później. Timeout, niejednoznaczne 200 i 500 wymagają
  uzgodnienia z CRM przed ręcznym ponowieniem. Deduplikacja e-maila przez 24h nie
  gwarantuje idempotencji aktywności demo ani transakcyjności błędu 500.
- Nie zmieniamy maili landingu, analityki ani integracji organizacji w portalu.
  Kontrakt CRM nie potwierdza wyłączenia jego maila do klienta: właściciel CRM
  powinien potwierdzić, że ta ścieżka nie wysyła drugiego potwierdzenia.

Wdrożenie: functions:syncDemoBookingsCrm,functions:syncContactSubmissionsCrm.
Hosting nie wymaga zmian. Stara zmienna CRM_CAPTURE_V2_ENABLED nie steruje już kodem.
Po wdrożeniu worker przetworzy także oczekujące kontakty; rekordy review/failed
nie są automatycznie wznawiane.

Test rzeczywisty: formularz kontaktowy, następnie potwierdzone demo na ten sam e-mail
w 24h. Sprawdzić w CRM jeden lead/deal, etap Umówione demo, datę/czas i konsultanta
aktywności oraz telefon do K. Mielczarka. Sprawdzić brak dodatkowego maila CRM.
Nie używać fikcyjnych zgłoszeń produkcyjnych do testów automatycznych.
Odbiór CRM i brak dodatkowych maili nie zostały potwierdzone testem produkcyjnym.

## Historyczny raport PR #10

# Formularz, demo, CRM i pomiar: stan 9 listopada 2026

## Ustalenia o produkcji

- HAR 61: POST /api/demo z 17:16:05 UTC, requestId `a5bf06d1-8b87-4362-9d08-470b26e3783e`, odpowiedź 403 CAPTCHA. Nie było potwierdzenia rezerwacji. Plik zawiera token i dane formularza; nie został dodany do repo.
- Odczyt źródeł faktycznie wdrożonej funkcji (updateTime 2026-11-01T22:33:24Z), konfiguracji klucza i Cloud Logging potwierdza: Enterprise SCORE, projekt usterka-lp, klucz zgodny z klientem, oczekiwana akcja demo_booking, backend dopuszcza www.usterka.net. Domena bazowa usterka.net jest na liście klucza. Nie znaleziono niezgodności wersji/klucza/action w kodzie.
- Historyczne logi zawierały tylko status HTTP, bez tokenProperties/riskAnalysis. Nie można odzyskać dokładnej przyczyny ręcznej próby z samego HAR.
- Kontrolowany test samego assessment, bez POST formularza: token valid=true, hostname=www.usterka.net, poprawne akcje demo_booking/contact_submit, score=0, reason=UNEXPECTED_ENVIRONMENT w automatycznym Chrome. Wyjaśnia ten test, NIE dowodzi powodu wcześniejszej ręcznej próby. Próg 0.5 pozostaje bez zmian.
- Kontakt w istniejącym kodzie wysyłał wyłącznie SMTP. Nie zapisywał zgłoszenia trwale, nie wysyłał go do CRM; UUID klienta zmieniał się przy każdej próbie i nie trafiał do API.
- Odczyt Firestore: contactSubmissions puste; demoBookings: jeden confirmed/sent oraz dwa starsze confirmed bez stanu CRM. Nie uruchamiano automatycznego backfillu.
- Istniejący worker demo używa aktywnego CRM_API_KEY, wersja 2. Bez odczytu wartości sekretu.
- Dostarczony lead-capture-index.ts: każdy POST tworzy nowego leada/deala. Brak idempotencji i transakcji; błędy deala/aktywności nie blokują 201. E-mail klienta jest już wyłączony. Dotychczasowa ścieżka organizacji pozostaje w funkcji niezmieniona.
- Właściwy endpoint: https://mzfcycyqvewhlnvisfpr.supabase.co/functions/v1/lead-capture. Nie użyto innych projektów Supabase. MCP do właściwego projektu odmawia dostępu; odczyt CRM przez SPP MCP zwraca błąd wewnętrzny.

## Zmiany w landingu

- ContactStore zapisuje zgłoszenie i stan dostarczenia w transakcji przed sukcesem API. UUID + fingerprint chronią przed powtórzeniem i zmianą danych pod tym samym ID. Osobne zapytanie tego samego e-maila ma osobne ID.
- Klient zachowuje tylko nieprzezroczysty UUID w sessionStorage. Po utracie odpowiedzi sprawdza GET /api/contact?submission=UUID. Nie przechowuje pól formularza w storage. Dwuklik blokuje flaga w trakcie wysyłki.
- retryContactSubmissions wysyła e-maile z osobnymi flagami dla właściciela i klienta, retry/backoff i lease; awaria SMTP nie cofa przyjęcia. Stały Message-ID ogranicza skutki powtórzeń, ale SMTP nie gwarantuje exactly-once po utracie potwierdzenia dostarczenia.
- Kontakt i demo używają wspólnego workera CRM, tego samego endpointu i CRM_API_KEY. V1 zachowuje ostrożne review po niepewnym POST. V2 obsługuje retry po timeoutach z tym samym ID dzięki transakcyjnemu potwierdzeniu CRM. Fencing lease chroni zapis spóźnionego workera.
- V2 wymaga handshake OPTIONS `x-usterka-capture-protocol: 2`. Stary endpoint nie otrzyma nowych POST, gdy włączono V2. Potwierdzenie musi zawierać lead/deal/activity oraz followup dla kontaktu.
- monitorLeadDelivery emituje błędy dla review/failed i zaległych zadań. Alert Cloud Monitoring trzeba utworzyć dla `crm_delivery_attention`, `lead_delivery_overdue`, `contact_crm_configuration_required` i `CRM v2 unavailable`.
- Diagnostyka CAPTCHA: requestId, stage, kod decyzji, valid, action, hostname, score, reason. Bez tokena, IP, User-Agent, formularza i sekretów. Nie zmieniono progu ani nie wyłączono zabezpieczenia.
- Statystyczna atrybucja (UTM, landing bez query, referrer tylko origin, CTA) jest dostępna po potwierdzonej zgodzie, z TTL 30 min. Backend weryfikuje aktualną wersję i datę potwierdzenia. Kontekst jest zapisywany strukturalnie i trafia do V2 `marketing`. Nie nadpisuje pierwszego źródła istniejącego leada/deala. Raw gclid/gbraid/wbraid ani GA client/session ID nie są kopiowane do Firestore/CRM/logów; ich obsługa pozostaje w Google tag zgodnie ze zgodą Ads. Ciągłość atrybucji prawdziwej kampanii wymaga osobnego testu.

## Rozszerzenie CRM do przeniesienia do repo CRM

`integrations/crm/lead-capture/index.ts` rozszerza DOSTARCZONĄ funkcję, nie tworzy drugiego endpointu. Bez protocol_version dotychczasowa organizacja działa jak wcześniej. Z protocol_version=2 i poprawnym x-api-key wywołuje jeden RPC.

`integrations/crm/capture-usterka-v2.sql` to kandydat migracji, **nie wdrożona migracja**. Wymaga przeglądu rzeczywistego schematu: UUID id, crm_deals.status='open', crm_stages.name/sort_order, typ crm_activities.type, ewentualne dodatkowe pola NOT NULL/triggery.

RPC atomowo zapisuje/powiązuje lead, otwarty deal (preferując Abonamenty, bez duplikowania istniejącego w innym pipeline), aktywność i potwierdzenie. Dla kontaktu etap Nowy lead, zapis formularza oraz follow-up zgodnie z istniejącą regułą now+3h, dni robocze 09:00–15:00 Warsaw. Dla demo etap Umówione demo (bez cofania dalszego), aktywność spotkania z linkiem Meet, datą UTC, strefą i event ID. Nie ma cichego fallbacku do innego pipeline’u. Błąd dowolnego zapisu cofa całość. Inny request_id istniejącego kontaktu tworzy nową aktywność, nie nowego otwartego deala. Zamknięte deale nie są otwierane na nowo.

Marketing jest w prywatnym potwierdzeniu ingestu; wyświetlenie go jako osobnych pól w UI CRM wymaga potwierdzenia schematu tego UI. Nie deklarujemy tego jako gotowego widoku CRM.

### Konfiguracja i kolejność

1. Udostępnić schemat CRM oraz potwierdzić typy aktywności. Zastosować migrację w testowym CRM, potem zweryfikować bazę, constraints, uprawnienia/RLS i testy.
2. W CRM skonfigurować **rzeczywiste** wartości `CRM_ONLINE_MEETING_TYPE` i `CRM_CONTACT_ACTIVITY_TYPE` z jego słownika/enum. Nie zgadywać `online_meeting`/`note`: to tylko wartości fixture testowej.
3. Wdrożyć rozszerzenie obecnego lead-capture i potwierdzić OPTIONS + powtórzony POST TEST do testowego backendu. Sekret endpointu nadal nazywa się LEAD_API_KEY; jego wartość odpowiada CRM_API_KEY w Firebase. Zachować SUPABASE_URL i SUPABASE_SERVICE_ROLE_KEY na serwerze. Nie zmieniano źródła rejestracji organizacji ani jej klienta Maintly.
4. W Firebase ustawić `CRM_CAPTURE_V2_ENABLED=true` dopiero po pkt 1–3. Domyślnie false: istniejące demo działa przez V1, nowe kontakty czekają trwale w kolejce i generują alert konfiguracji. Nie włączać V2 na niezmienionym endpointzie.
5. Wdrożyć functions (contactForm, demoBooking, retryContactSubmissions, syncContactSubmissionsCrm, syncDemoBookingsCrm, monitorLeadDelivery oraz istniejące retryDemoBookings, jeśli zmieniły się wspólne moduły), potem hosting z AKTUALNEGO main z zachowaniem niezacommitowanych zmian bloga. Nie deployować hostingu z tej izolowanej gałęzi przed scaleniem zmian blogowych.
6. Sekrety SMTP_HOST/PORT/USER/PASS/SECURE, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL, ALLOWED_ORIGINS pozostają. Konto funkcji potrzebuje Firestore, recaptchaenterprise.assessments.create, istniejącego dostępu Calendar i Secret Manager. Nie dodawano sekretów do repo.
7. Utworzyć i sprawdzić alerty kolejek. Nie resetować legacy review/sending do pending automatycznie: najpierw potwierdzić po identyfikatorze, czy CRM już zapisał zgłoszenie.

## Mapowanie pomiaru

| Wynik biznesowy | GA4 (zgodność) | Natywna akcja Ads |
| --- | --- | --- |
| Trwale przyjęty kontakt | contact_success (odpowiednik postulowanego contact_form_success, bez nowej duplikującej nazwy) | AW-17689312654/YvBdCLuKoLIdEI779fJB |
| Potwierdzone demo | demo_booking_success | AW-17689312654/O73eCLTjo7IdEI779fJB |
| Utworzenie organizacji | environment_created, poza zakresem zmian | AW-17689312654/aP99CLHjo7IdEI779fJB, bez zmian |

Istniejący generate_lead pozostaje zgodnościowym zdarzeniem agregującym z lead_type; nie dodawać jego osobnego importu do Ads ani równoległego kluczowego celu dla tych samych wyników. contact_success/demo_booking_success mają niezależną zgodę statystyczną; natywne conversion niezależną zgodę reklamową. ID jest tylko lokalnym kluczem deduplikacji, nie parametrem Google. Brak PII. Brak replay po odmowie, późniejszej zgodzie, odświeżeniu czy callbacku CRM. Testowe hosty i measurement_test=1 nie uruchamiają pomiaru.

Stan GA4/Ads w panelu nie został odczytany ani zmieniony. Obowiązuje wcześniejszy etap weryfikacji: demo z GA4 Primary, native demo Secondary. Po rzeczywistej weryfikacji native: potwierdzić liczenie Jedna, przełączyć native demo na Primary i równocześnie wycofać jego import GA4 z celów kampanii; zachować zdarzenie GA4. Analogicznie kontakt ma mieć jedno źródło wyniku w Ads. Nie zmieniać budżetu ani strategii. Sam HTTP 200 Google nie dowodzi atrybucji ani naliczenia w raporcie.

## Weryfikacja

- Testy backendowe: trwała akceptacja, fingerprint konflikt, 20 powtórzeń, lease, częściowe SMTP, brak drugiego wydarzenia po timeout, retry V2 i blokada V1, CAPTCHA, zgody, atrybucja.
- Testy frontendowe: niezależne kombinacje zgód, błędy/pending bez konwersji, właściwe send_to, ponowienie i refresh, brak PII, wykluczenie testów. Test regresji dostarczonego kontraktu organizacji wykonuje starszą ścieżkę funkcji (lead/deal/call), bez nowego RPC.
- `tests/contact-browser.integration.mjs`: faktyczny Chrome, lokalny serwer port 4335, wszystkie API/Google zamockowane; dwuklik, utrata odpowiedzi, recovery GET, zachowanie danych, brak drugiego POST, widoki 390/1280. To nie jest test produkcyjnego transportu ani CRM.
- `integrations/crm/test-sql.mjs`: PostgreSQL przez PGlite 0.5.16, izolowana minimalna fixture, faktyczne wykonanie SQL/RPC, rollback całej transakcji, replay, kontakt istniejący, brak cofania etapu, brak dostępu anon, DST marca/października. Nie potwierdza zgodności ze schematem PROD.
- Deno 2.9.6: `deno check --lock=integrations/crm/deno.lock integrations/crm/lead-capture/index.ts`. Supabase-js przypięty do 2.119.0.

### Pozostały E2E i porządkowanie

Najpierw testowe CRM/Firebase i akcje pomiarowe. Wszystkie nazwy TEST + unikatowy identyfikator. Kontrolowany produkcyjny formularz `?measurement_test=1` dopiero PO wdrożeniu tej poprawki; wcześniej ten parametr nie wyłącza starych tagów! Nie używać nieistniejących adresów odbiorców do wysyłania e-maili.

Kontakt: zapisać UUID, potwierdzić contactSubmissions, crmId/deal/activity/followup i wiadomości. Ponowić ten sam UUID, potem wysłać nowe zapytanie tym samym kontaktem: jeden otwarty deal, nowa aktywność.
Demo: potwierdzić Calendar event ID i Meet, demoBookings confirmed, CRM deal Umówione demo lub dalszy, aktywność w tej samej godzinie Europe/Warsaw. Zasymulować timeout CRM po commit i wykazać identyczne IDs po retry.
CAPTCHA: niepoprawny token daje 403 bez Calendar/CRM/GA4/Ads; ręczny świeży token wymaga odczytu nowej bezpiecznej diagnostyki. Nie używać ponownie tokenów z HAR.
Pomiar: testy zgód i eventów w osobnym strumieniu/akcjach; Tag Assistant/Network właściwa etykieta i jedno żądanie; dopiero rzeczywista konwersja z kampanii sprawdza atrybucję. W tym zadaniu nie wygenerowano testowych konwersji do produkcyjnych usług.
Po teście: po zapisaniu dowodów anulować wyłącznie TEST event w Calendar, zamknąć/usunąć powiązane TEST aktywności i deal, usunąć TEST lead tylko jeśli nie ma innych powiązań. Nie usuwać klientów ani realnych spotkań. Nie usuwać potwierdzeń idempotencji, gdy stare callbacki mogą jeszcze nadejść. Żaden nowy produkcyjny rekord CRM/Calendar nie został utworzony w dotychczasowych testach.

## Wynik bieżącego wdrożenia diagnostyki

Wdrożono wyłącznie funkcję demoBooking do europe-west1. Kontakt, hosting i nowe workery nie były wdrażane. Produkcyjny GET /api/demo: HTTP 200, 34 sloty. POST z celowo pustym tokenem: HTTP 403, requestId b33271ae-4dcd-4fa6-8e3f-444b252c84f3. Ta próba nie uruchamiała klienta GA/Ads, Calendar ani CRM. Nowa diagnostyka ma umożliwić rozstrzygnięcie następnej ręcznej próby; nie deklarujemy usunięcia historycznego błędu CAPTCHA.
