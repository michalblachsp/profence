# Standard redakcyjny bloga Usterka

## Treść i układ

- Zachowuj znaczenie, liczby, warunki, przykłady, tabele i zastrzeżenia źródła.
  Nie przepisuj tekstu merytorycznie bez prośby użytkownika.
- Lead powinien być krótki (1–3 zdania). Pozostałe informacje wprowadzenia
  przenieś do krótkich akapitów lub ramki z główną myślą, zamiast je usuwać.
- Dziel długie akapity w naturalnych miejscach. Unikaj więcej niż 2–3 kolejnych
  akapitów bez nagłówka, listy, przykładu, tabeli, diagramu lub wyróżnienia.
- Kroki procesu przedstawiaj jako ponumerowane, wyraźnie oddzielone bloki.
  Sygnały problemu, błędy i FAQ grupuj w karty z nagłówkiem i krótką treścią.
- Rzeczywiste wyliczenia przedstawiaj jako semantyczne listy. Nie zmieniaj
  każdego zdania w osobny bullet. Zachowuj kolejność treści i tabel ze źródła.
- Wyróżniaj najważniejsze wnioski i ograniczenia w ramkach. Nie chowaj
  zastrzeżeń o dostępności funkcji w drobnym druku.
- Pogrubiaj skróty i ich rozwinięcia przy objaśnieniu, np.
  **CMMS (Computerized Maintenance Management System)**. Korzystaj z
  `ArticleText`, dodając do niego nowe terminy, jeśli są potrzebne.
  Wyróżniaj krótkie kluczowe pojęcia, nie całe długie akapity.

- Nie ustawiaj obok siebie diagramu i paska podsumowania powtarzających te same
  informacje. Każdy element wizualny ma wnosić coś konkretnego. Usuń dekoracje,
  które można pomylić z liczbą, statusem lub kontrolką.
- Usuwaj puste wstępy typu „Najprościej mówiąc:”. Zachowuj zastrzeżenia
  merytoryczne. Nie dodawaj wypełniaczy, aby zapełnić komponent.

## Komponenty i identyfikacja

- Nowe dłuższe wpisy przechowuj w `src/data/articles` i renderuj wspólnym
  szablonem. `ArticleBlocks` obsługuje paragraph, heading, list, table, callout,
  card (z blokami wewnętrznymi), image oraz device-history. Nie używaj `set:html` dla copy.
- Używaj tokenów `--article-text`, `--article-meta`, `--article-subheading`,
  `--article-heading`, `--article-title`. Font Geist i paleta Usterki pozostają
  wspólne. Tekst/listy/tabele: 16 px, metadane: 14 px, H3: 20 px,
  H2: 24–30 px, H1: 32–44 px.
- W dłuższym wpisie rozmieść 3–4 adekwatne ilustracje przy różnych sekcjach,
  nie tylko jedną grafikę na początku. Dobieraj je do konkretnych przykładów:
  autentyczny screen, zdjęcie lub prosty diagram procesu. Nie wstawiaj obrazów
  z innych produktów ani ilustracji sugerujących nieistniejące funkcje.
- Obraz ma wspierać sąsiednią treść, mieć alt i wymiary, skalować się bez
  ucinania istotnych szczegółów. Obrazy poniżej pierwszego ekranu ładuj lazy.
  Dla zdjęć używaj WebP; dla prostych diagramów SVG. Unikaj dodatkowych bibliotek.
- Tabele mogą przewijać się we własnym kontenerze; cała strona nie może
  przewijać się poziomo. Zachowuj fokus klawiatury i etykietę kontenera.

## Kontrola przed oddaniem

- Sprawdź listę bloga, wyszukiwanie, spis treści, linki CTA i powiązane wpisy.
- Dodaj metadane, właściwego autora, miniaturę i trasę do sitemap.
- Porównaj zawartość ze źródłem, w tym wszystkie komórki tabel.
- Obejrzyj górę i środek artykułu na 390 i 1280 px; sprawdź też 768 i 1440 px.
  Zweryfikuj pogrubienia rozwinięć skrótów i brak ścian tekstu.
- Uruchom build produkcyjny, testy z produkcyjnymi zmiennymi SEO oraz Astro check.
  Nie wysyłaj fikcyjnych konwersji i nie wdrażaj bez polecenia.

- Nie używaj miniatur całych formularzy jako ozdobników. Jeżeli tekst interfejsu
  jest nieczytelny w rozmiarze artykułu, wybierz adekwatne zdjęcie stockowe
  z prawem wykorzystania lub czytelną, responsywną infografikę.

- Przygotowuj grafiki specyficzne dla tematu wpisu, o różnych kompozycjach.
  Używaj najwyżej jednego zdjęcia/screenu powtórzonego z innych artykułów;
  pozostałe wizualizacje powinny objaśniać treść tego wpisu. Infografiki
  kodowane w HTML/SVG zachowują Geist, paletę Usterki i responsywność.
