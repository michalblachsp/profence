# Specyfikacja zgód i analityki
Wersja 2026-12-05.2. GA4: 567389009 / G-F8EKWQ3239; Clarity: zo15jk1b3x. Pomiar ograniczony do profence-lp.web.app i profence-lp.firebaseapp.com.

Pierwsza warstwa: „Akceptuję analitykę” włącza GA4 i Clarity opisane bezpośrednio w panelu; „Odrzucam” pozostawia oba wyłączone. „Dostosuj” ujawnia osobne, domyślnie niezaznaczone opcje. Brak działania, przewijanie ani dalsze korzystanie nie oznacza zgody. Panel jest dostępny w stopce. Wycofanie usuwa dostępne własne cookies i przeładowuje stronę, aby zakończyć pracę skryptów; nie usuwa cookies na cudzych domenach ani historycznych danych u dostawców.

Zapis lokalny profence.consent.v2 zawiera wersję, czas, losowy ID, oba wybory i akcję; ważny 180 dni. Stare/inne wersje nie są uznawane. Nie ma centralnego dziennika zgód. Zachować archiwum kodu panelu i polityk oraz wyników testów, a ograniczenie indywidualnego dowodu ocenić organizacyjnie. Nie opierać zgody na samym wysłaniu zdarzenia analitycznego.

Zdarzenia: page_ready, cta_click, contact_click, model_select, surface_select, gallery_open, faq_open, section_view, scroll_depth, calculator_start, calculator_option, form_start, form_validation_error, inquiry_prepared. Parametry mają zamknięty słownik, bez treści formularza, numerów telefonu, e-maili, dokładnych wymiarów i cen. inquiry_prepared oznacza przygotowanie e-maila, nie potwierdzoną wysyłkę ani pozyskany lead. Rzeczywistej wysyłki przez program pocztowy witryna nie potrafi potwierdzić.

Google: reklamowe zgody pozostają denied, sygnały reklamowe wyłączone; URL strony bez query, referrer ograniczony do origin, UTM tylko ograniczone identyfikatory kampanii. Clarity: zgoda analytics_Storage, ad_Storage denied; formularze i pola zamaskowane. Samo maskowanie pól nie usuwa potencjalnych danych osobowych wpisanych w adres strony: nie używać takich URL ani linków kampanii. Przed nową integracją powtórzyć testy i zaktualizować informację.
