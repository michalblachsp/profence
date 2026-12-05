# ProFence — pomiar zapytań i CPL

Stan prac 2026-12-05. GA4: 567389009, strumień G-F8EKWQ3239.

## Zdarzenia

- `view_offer`: wybór wariantu ogrodzenia, parametr `model`.
- `view_project`: otwarcie zdjęcia galerii, `image_index`.
- `quote_click`: przejście do kalkulatora/kontaktu, `destination`, `placement`.
- `phone_click`, `email_click`, `whatsapp_click`: intencja kontaktu, `placement`; nie są leadami ani potwierdzeniem rozmowy. WhatsApp działa tylko dla istniejących w przyszłości linków.
- `form_start`: pierwsza interakcja z formularzem po zgodzie, `form_id`.
- `generate_lead`: wyłącznie po HTTP 202 z `ok:true`; zdarzenie nie zawiera danych klienta ani kwoty wyceny. Powtórne powiadomienie o tym samym requestId w dokumencie nie daje kolejnego zdarzenia.
- Dotychczasowe zdarzenia `contact_click`, `model_select`, `gallery_open`, `section_view`, `scroll_depth`, `calculator_*` zostają dla ciągłości. To równoległe nazwy tych samych interakcji — nie sumować ich jako niezależnych konwersji.
- Pobrania obsługuje pomiar rozszerzony GA4 `file_download`. Nie dodano drugiego trackera pobrań; brak katalogu/linku oznacza brak takiej interakcji. Nie liczymy pobrania PDF załączonego do e-maila jako kliknięcia na stronie.

`generate_lead` zostało utworzone w panelu GA4 jako kluczowe zdarzenie: raz na zdarzenie, bez domyślnej wartości. `qualify_lead` i `close_convert_lead` już były oznaczone jako kluczowe. Ich automatyczne wysyłanie wymaga rzeczywistej zmiany statusu w procesie sprzedaży/integracji CRM; obecna witryna nie generuje fikcyjnych kwalifikacji ani sprzedaży. Kliknięcia kontaktowe nie są kluczowymi zdarzeniami.

## Rejestr konwersji

`profence-lp / profence-inquiries / leadConversions/{sha256(requestId)}` jest zapisywany atomowo razem ze zgłoszeniem. Ponowienie, konflikt danych lub przekroczony limit nie dopisuje konwersji. Rekord zachowuje idempotencję również po usunięciu 30-dniowej kolejki formularzy. Retencja rejestru: 365 dni, codzienne sprzątanie. Dostęp wyłącznie przez IAM/Admin SDK, bez publicznych odczytów.

Pola: `createdAt` (czas serwera), `formId`, `stage`, `channel`, `attribution`, `attributionModel`, `expiresAt`, techniczny fingerprint. Brak danych kontaktowych, wiadomości i plików. Powiązanie ze zgłoszeniem jest pseudonimowe, nie anonimowe. Rejestr liczy przyjęte zapytania, nie unikalne osoby. Dwie różne wysyłki tej samej osoby mogą dać dwa leady.

Po zgodzie zapisujemy first touch i last non-direct touch (90 dni bez przedłużania) w `profence.attribution.v1`. UTM-y: source, medium, campaign, id, content, term. Identyfikator kampanii `utm_id` jest kluczem łączenia z kosztami. Parametry muszą być slugami ASCII bez spacji i danych kontaktowych. Dopuszczone są numeryczne ID kampanii. Źródło i medium są normalizowane do kanału po stronie serwera. Wejście bezpośrednie nie nadpisuje poprzedniej kampanii. Samo `fbclid` nie oznacza reklamy płatnej. Obecność gclid/gbraid/wbraid pozwala rozpoznać Google CPC, ale nie odtworzyć ID kampanii. Surowe identyfikatory kliknięć nie są przechowywane ani wysyłane do dostawców.

Bez zgody przyjmujemy zapytanie, `attribution=null`, `channel=unattributed`. To nie jest ruch organiczny. Wycofanie usuwa atrybucję w przeglądarce i zatrzymuje dalszy pomiar. Nowa wersja panelu: 2026-12-05.3, z ponownym wyborem celu.

## Oznaczanie linków reklam

Google Ads — final URL suffix (bez znaku `?`):

```text
utm_source=google&utm_medium=cpc&utm_id={campaignid}&utm_campaign=profence&utm_content={creative}&utm_term={keyword}
```

Keyword może zawierać spacje; taki `utm_term` zostanie pominięty przez allowlistę. ID kampanii i reklamy nadal działają. Zachować automatyczne tagowanie Google, ale nie traktować go jako substytutu `utm_id` w naszym rejestrze.

Dowolny inny kanał ma ten sam kontrakt. Przykład przyszłych reklam Meta (obecnie bez wdrożenia piksela ani zmian konta):

```text
utm_source=meta&utm_medium=paid_social&utm_id={{campaign.id}}&utm_campaign=profence&utm_content={{ad.id}}
```

## Koszt leada

1. Eksport rejestru za okres przez uprawnione konto Google Cloud (ADC) lub istniejące logowanie Firebase CLI z opcją `--firebase-cli` do pliku poza Gitem:

```sh
node functions/scripts/export-lead-conversions.mjs 2026-12-04T23:00:00Z 2026-12-05T23:00:00Z output/leads.json
```

Granice ISO są jawne i koniec jest wyłączny. Daty raportu są w Europe/Warsaw (latem inny offset niż w powyższym zimowym przykładzie).

2. Dane kosztowe z Google Ads/Windsor lub eksportu konta normalizujemy do JSON. Jeden rekord na platformę, ID kampanii i dzień; uwzględnić pełny okres oraz dni z zerowym wydatkiem:

```json
[{"date":"2026-12-05","platform":"google_ads","campaignId":"123456789","currency":"PLN","spend":200}]
```

To przykład syntetyczny, nie rzeczywiste koszty ProFence. Przy wielu kontach najpierw ograniczyć eksport do właściwego konta i kampanii ProFence. Dane dzienne muszą używać Europe/Warsaw i PLN. Kwoty Google Ads w micros podzielić przez 1 000 000, kwoty `spend` z Windsor są już w jednostkach waluty.

3. Raport:

```sh
node scripts/lead-cpl.mjs output/leads.json output/costs.json 2026-12-05 2026-12-05 output/cpl.json
```

Łączenie po `platform + campaignId`. CPL = suma wydatków / liczba zapisanych zapytań przypisanych do kampanii w okresie. Duplikaty leadów są usuwane po ID; zduplikowane koszty i waluta inna niż PLN przerywają obliczenia. Brak kosztów lub brak leadów daje `null`, nie 0 ani Infinity. Koszt kampanii bez leadów nadal jest widoczny. Pola `costDays` i komunikat raportu wymagają kontroli kompletności źródła kosztowego.

CPL jest obserwowanym kosztem przypisanego zapytania. Nie rozdziela nieustalonych źródeł proporcjonalnie i nie odtwarza konwersji osób bez zgody. Różnice względem Google Ads są oczekiwane ze względu na zgodę, okna atrybucji, datę kliknięcia vs datę zapytania i modelowanie platformy. Wartość wyceny nie jest przychodem ani wartością leada.

## Status integracji z kontami

- Panel GA4: brak połączenia z Google Ads. Nie zaimportowano konwersji do konta reklamowego ani nie zmieniono optymalizacji stawek.
- Bezpośrednie API GA4 wymaga ponownego logowania ADC. Konfigurację kluczowego zdarzenia wykonano przez istniejącą sesję panelu.
- Windsor wykrywa konto SPP 198-869-7211, ale odczyty kosztów są wstrzymane przez limit planu (5 podłączonych kont przy limicie 1). Nie pobrano rzeczywistych wydatków ani nie ustawiono automatycznej synchronizacji. Nie zmieniano subskrypcji lub połączeń innych projektów.
- Integracja Meta odłożona na wyraźne polecenie użytkownika. Format atrybucji pozostaje wielokanałowy.

Do uruchomienia raportowania kosztów potrzebne są: potwierdzone konto/kampanie ProFence, oznaczenie linków `utm_id` i dostępny eksport kosztów. Do raportowania konwersji bezpośrednio w Google Ads potrzebne jest jeszcze połączenie GA4–Ads i import `generate_lead` bez dublowania go drugim głównym tagiem.

## Weryfikacja

`npm test`, `npm run test --prefix functions`, `npm run check`, `npm run prepare:hosting`, `node scripts/check-marketing-tracking.mjs`.
Test przeglądarkowy przechwytuje wszystkie żądania: nie wysyła testowych zapytań, maili ani konwersji do produkcji. Sprawdza zgody, przejście z kampanii na kontakt, model i galerię, nieudaną wysyłkę, ponowienie i jedno zdarzenie po sukcesie.

## Szczegółowy pomiar CTA

Każdy przycisk ma stabilny `data-cta-id` w kodzie; katalog: `cta-catalog.json`. Dla wariantów modelu osobne `home_model_0_quote`–`home_model_3_quote`, nagłówek desktop/mobile osobno. CTA współdzielone (np. stopka, poradnik) rozróżniamy również po `cta_page`. Mierzymy główne przyciski akcji i linki kontaktowe; zwykła nawigacja ma `navigation_click`.

- `cta_view`: raz na CTA i odsłonę, po co najmniej 50% widoczności przez 1000 ms, w aktywnej karcie, po zgodzie. Środek widocznego fragmentu nie może być przykryty innym elementem. Ukryte menu, tło pod panelem zgód i zakładka w tle nie nabijają wyświetleń. Kliknięcie przed upływem sekundy również potwierdza ekspozycję (`view_method=click`). Widoczność jest pomiarem technicznym, nie dowodem przeczytania tekstu.
- `cta_click`: każde kliknięcie. `first_click=true` tylko dla pierwszego kliknięcia danego CTA na odsłonie, pozostałe `false`.
- Parametry: `cta_id`, `cta_page`, `cta_placement`, `cta_target`. Żadnych surowych adresów mailto/tel ani treści formularzy. Tekst przycisku odczytujemy z katalogu/kodu, nie zbieramy z dowolnego DOM.
- `generate_lead`: `cta_id` i `cta_page` oznaczają ostatni CTA inny niż przycisk wysyłki; osobno `submit_cta_id`. Te same informacje trafiają do `attribution.cta` w Firestore. Nowe wejście z kampanii resetuje poprzedni CTA; backend odrzuca CTA sprzed aktualnego wejścia przypisanego do kampanii.
- Zarejestrowano w GA4 osiem wymiarów o zakresie zdarzenia: `cta_id`, `cta_page`, `cta_placement`, `cta_target`, `first_click`, `submit_cta_id`, `view_method`, `form_id`. Nie utworzono dodatkowych konwersji od kliknięć.

Raport GA4: wiersze `CTA identyfikator` + `CTA strona`, liczba zdarzeń osobno dla `cta_view`, `cta_click` z filtrem `first_click=true`, i `generate_lead`. CTR CTA = pierwsze kliknięcia / wyświetlenia. Liczba wszystkich kliknięć jest osobną miarą aktywności, nie licznikiem CTR. Leady / kliknięcia w tym samym zakresie dat to wskaźnik okresowy, nie ścisła konwersja kohorty: zapytanie może przyjść później. Ostatni CTA to model przypisania, nie dowód przyczynowości.

Eksport CPL zawiera dodatkowo `ctaLeadRows` z liczbą zapisanych zapytań per CTA i strona. Wiersz `(unknown)` jawnie obejmuje brak zgody lub brak poprzedzającego CTA. Nie przypisujemy wydatków kampanii do pojedynczych przycisków bez dodatkowego uzasadnionego modelu.

Weryfikacja rzeczywistej bazy: `node functions/scripts/verify-marketing.mjs` — izolowane podkolekcje, konkurencyjna deduplikacja, kampania, CTA i projekcja eksportu sprawdzone; dane testowe usunięte, bez SMTP i GA4.

## Publikacja i wynik końcowy

2026-12-05: wdrożono `submitInquiry`, `cleanupInquiries` i Firebase Hosting. Zweryfikowano produkcyjne `privacy.js` i `cta.js` przez dokładne porównanie treści z plikami źródłowymi; CTA i skrypt występują na stronie głównej, kontakcie i kalkulatorze. Endpoint odrzuca puste zgłoszenie kodem 400. Nie wysyłano testowych leadów ani maili do produkcyjnej kolejki.

Testy: 23 frontendowe + 20 backendowych, Astro/TypeScript, build i SEO, scenariusze przeglądarkowe przy 1440 i 390 px, rzeczywiste izolowane transakcje Firestore oraz eksport. Wszystkie przeszły. Na 25 zbudowanych stronach sprawdzono 215 wystąpień CTA: brak powtórzonych ID w obrębie jednej strony i brak głównych przycisków `pf-button` bez oznaczenia.

Eksport rejestru za 2026-12-05 w Europe/Warsaw zwrócił 0 zapisanych konwersji w momencie kontroli. Nie wykonano migracji historycznych zapytań do statystyk. Dane zaczynają się zbierać od wdrożenia i właściwej zgody. Rzeczywisty CPL pozostaje nieobliczony do czasu dostępności kosztów i leadów.

## Etapy sprzedaży i rzeczywista marża (2026-12-05)

Dodano administracyjną aktualizację `new → qualified → quoted → won` (lub `lost`) i raport kohorty pozyskanych leadów. Nie jest to automatyczna integracja z CRM. Osoba obsługująca zapytanie musi zapisać jego etap; brak statusu nie oznacza sprzedaży. Telefon i e-mail pozostają mikrozdarzeniami, bez automatycznego tworzenia zamówień. Ten mechanizm nie wysyła statusów offline do GA4/Google Ads.

Po `npm run build --prefix functions` przygotuj plik np. `qualified.json`:
```json
{"eventId":"qualification-unique-001","expectedStage":"new","stage":"qualified"}
```
`node functions/scripts/update-lead-sales.mjs LEAD_ID qualified.json --firebase-cli` wykonuje próbę bez zapisu; `--apply` zapisuje atomowo oba rejestry. Alternatywnie użyj ADC bez `--firebase-cli`. Identyfikator pochodzi z eksportu, a nie z adresu e-mail. Powtórzenie eventId z identyczną treścią nie dubluje zdarzeń. Zmiana treści lub nieaktualny etap powoduje błąd. Obsługa wymaga istniejących rekordów `leads` i `leadConversions`, w okresie ich retencji.

Dla `won` wymagane są rzeczywiste kwoty netto PLN (do dwóch miejsc): `financials.revenueNetPLN`, `goodsNetPLN`, `logisticsNetPLN`, `installationNetPLN`, `otherNetPLN`. Zero kosztu podaj wyłącznie, gdy faktycznie nie wystąpił. Kwoty kalkulatora nie są przychodem.

Eksport rejestru uwzględnia teraz `stageReached` i `financials`. Raport:
```sh
node scripts/sales-funnel.mjs leads.json costs.json 2026-12-01 2026-12-31 report.json
```
Format kosztów jak w raporcie CPL powyżej. Raport pokazuje formularze, kwalifikacje, oferty, wygrane i utracone zapytania, przychód, koszty oraz marżę kwotową przed i po reklamie per kampania. Daty określają pozyskanie leada, a status jest najnowszym zapisanym stanem. Brak danych finansowych lub pełnych kosztów reklamy daje `null`, nie pozorny zysk. Wynik nie obejmuje niepodanych kosztów ogólnych ani podatku dochodowego. Nie zmieniano statusów rzeczywistych klientów w ramach wdrożenia.
