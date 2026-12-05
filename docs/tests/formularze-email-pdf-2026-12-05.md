# Test formularzy, doręczenia e-mail i PDF — 5 grudnia 2026

Testowano działającą witrynę https://profence.pro w godz. 12:14–12:18 Europe/Warsaw. Adres klienta testowego i obsługi: `m.blach@sppro.io`. Zgłoszenia oznaczone `TEST E2E PROFENCE`, bez prawdziwych danych klienta i bez zamówienia. Nowe szablony były już wdrożone przed rozpoczęciem testu; w tym teście nie wdrażano aplikacji.

## Rzeczywiste przejście od formularza do skrzynki

| Scenariusz | Przeglądarka / szerokość | Wynik API | Wynik w Gmail | PDF |
| --- | --- | --- | --- | --- |
| Kontakt, 20 m / 180 cm | Chrome / 1440 px | 202 | Obsługa i klient: INBOX | Nie dotyczy |
| Kalkulator, 20 m / 180 cm, 1 furtka, dostawa osobna, plik klienta | Chrome / 390 px | 202 | Obsługa i klient: INBOX | PF-A106F19698A3039B |
| Działka 10 × 5 m, obwód 30 m, brama, 1 furtka | Chrome / 390 px | 202 | Obsługa i klient: INBOX | PF-17A3D8F70C4561B6 |
| Kalkulator, wysokość 160 cm, wycena indywidualna | Chrome / 1440 px | 202 | Obsługa i klient: INBOX | PF-1CF3836AD5959AB7 |

Potwierdzono wszystkie 8 wiadomości w skrzynce odbiorczej (żadna w SPAM), a nie tylko przyjęcie przez SMTP. Każde z czterech zgłoszeń w Firestore ma `state=sent`, `ownerSent=true`, `customerSent=true`, `attempts=1`. Czas do wysłania wyniósł około 26–42 s, zgodnie z kolejką uruchamianą raz na minutę.

- [Potwierdzenie kontaktu](https://mail.google.com/mail/u/?authuser=m.blach%40sppro.io#all/1a245ea34be595bf)
- [Mail klienta ze standardową wyceną](https://mail.google.com/mail/u/?authuser=m.blach%40sppro.io#all/1a245ea34c7ddb9d)
- [Mail klienta z wyceną częściową](https://mail.google.com/mail/u/?authuser=m.blach%40sppro.io#all/1a245eb17e8b2f28)
- [Mail klienta z wyceną indywidualną](https://mail.google.com/mail/u/?authuser=m.blach%40sppro.io#all/1a245eb182d80a10)

Wiadomość klienta standardowej wyceny ma `SPF=pass`, `DKIM=pass`, `DMARC=pass`, poprawny Reply-To `m.blach@sppro.io`, treść HTML i text/plain oraz obrazy CID. Nadawcą pozostaje autoryzowany `ProFence <contact@spprofessionals.io>`.

## Kontrola odebranych załączników

Pobrano z Gmail rzeczywiście doręczone PDF-y, wyodrębniono ich tekst i wyrenderowano dokumenty do PNG. W każdym PDF sprawdzono numer zgłoszenia/wyceny, unikalny opis testu, polskie znaki i kwoty lub brak kwot przy wycenie indywidualnej. Pliki mają po dwie strony: zestawienie oraz dodatkowy opis/odcinki.

- Standard: 13 706,79 zł netto + 3152,56 zł VAT = 16 859,35 zł brutto. Zgodność strony, treści HTML/text i odebranego PDF.
- Działka i brama: 17 821,17 zł netto + 4098,87 zł VAT = 21 920,04 zł brutto. 16 modułów, liczenie oddzielnie odcinków 10; 5; 10; 5. PDF i mail oznaczają sumę jako częściową bez bramy. Strona zgodnie z obecną logiką pokazuje „Wycena indywidualna” dla kompletnego zamówienia z bramą.
- Wysokość 160 cm: PDF i mail mówią „Wycena indywidualna”; brak pozornej sumy 0 zł.
- Plik `TEST-zalacznik-klienta.pdf` trafia wyłącznie do obsługi. Klient otrzymuje wygenerowaną wycenę, bez zwrotnego załącznika wejściowego. Obrazy w potwierdzeniu są częściami inline, a wycena jest załącznikiem application/pdf.

Artefakty lokalne (poza Gitem): `output/inquiry-e2e/{contact,calculator,partial,manual}.json`, zrzuty stron, `received-*.pdf`, rendery stron PDF i `api-checks.json`.

## Walidacja i odporność

Na produkcyjnym API sprawdzono:

- Ponowienie identycznego zgłoszenia: 202 i ten sam requestId; brak dodatkowego maila klienta w ponownej kontroli Gmail.
- Ten sam requestId, zmieniona treść: 409.
- Błędny e-mail: 400.
- Niepoprawny podpis pliku udającego PDF: 400.
- Niedozwolony Origin: 403.

W przeglądarce lokalnej, przy 390 i 1440 px: oba formularze, błąd 503, ponowienie z tym samym identyfikatorem, potwierdzenie zapisu, blokada ponownego kliknięcia i nowe zgłoszenie po zmianie treści; załącznik; przełączanie długość/działka, puste i błędne wymiary, wyliczony obwód, zgodność przesłanych pól, brak poziomego przewijania. Te testy przechwytują API i nie wysyłają poczty.

Automatyczne zestawy: 14/14 testów backendu i maili, 19/19 testów witryny (w tym 180 000 kombinacji długość/furtki/dostawa), Astro/TypeScript bez błędów. Macierz kalkulatora obejmuje ceny, granice transportu, suwaki, modele, kolory, powierzchnie, podłoże, parametry URL i walidację. Każdy przebieg obejmuje 161 scenariuszy. Chrome na produkcji zaliczył asercje przy 1440/390/320 px, ale jego proces zawiesił się przy zamykaniu przeglądarki; zakończono wyłącznie ten proces testowy. Powtórzenie Chrome 390 px lokalnie zakończyło się poprawnie (exit 0). WebKit 390 px lokalnie i 1440 px na produkcji również zakończył się poprawnie (exit 0).

## Poprawki narzędzi testowych

`check-calculator-matrix.mjs` oczekiwał starego zdarzenia `profence:inquiry-prepared` i komunikatu, że mail nie został wysłany. Test zaktualizowano do `profence:inquiry-submitted` po odpowiedzi 202 i dodano bezwarunkowe przechwytywanie `/api/inquiry`, aby masowa macierz nigdy nie wysyłała wiadomości. W pierwszym uruchomieniu stary test doszedł do próby wysłania fikcyjnego adresu example.com przed przerwaniem; końcowa kontrola całej kolekcji potwierdziła, że to zgłoszenie nie zostało zapisane. Kolekcja zawiera wyłącznie cztery świadome testy na adres użytkownika, wszystkie w stanie sent.

Testy formularzy i wymiarów otrzymały zmienną `INQUIRY_TEST_URL`, aby działały na bieżącym porcie serwera. Nowy `scripts/test-inquiry-live.mjs` wymaga jawnego `--live`, `INQUIRY_TEST_EMAIL` i `INQUIRY_TEST_CASES`; zapisuje dowody wysłania i nie uruchamia się przypadkowo w testach jednostkowych.

Zakres potwierdzenia: rzeczywisty Gmail wskazanej skrzynki, Chrome i WebKit; nie testowano aplikacji Outlook ani wszystkich możliwych domen odbiorców. Wiadomości i zgłoszenia testowe pozostawiono do wglądu; baza usunie zgłoszenia zgodnie ze swoją retencją 30 dni.
