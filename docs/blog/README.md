# Dodawanie nowego artykułu

1. Skopiuj jeden z plików z katalogu `templates`.
2. Zmień nazwę pliku na docelowy slug, np. `jak-ustalic-priorytety-zgloszen.md`.
3. Uzupełnij pola w nawiasach kwadratowych i usuń komentarze redakcyjne.
4. Dodaj źródła, linki wewnętrzne oraz krótki brief grafiki.
5. Przekaż gotowy plik do publikacji wraz z datą publikacji i okładką.

## Wybór szablonu

- `01-poradnik.md` — instrukcja, proces lub odpowiedź na pytanie „jak”.
- `02-porownanie.md` — wybór między narzędziami, modelami lub sposobami pracy.
- `03-use-case.md` — konkretny problem, przebieg wdrożenia i rezultat.

## Ważne

Obecna strona przechowuje opublikowane artykuły w kodzie. Szablony pozwalają samodzielnie przygotować kompletny materiał, ale publikacja wymaga jeszcze dodania metadanych w `src/data/blogPosts.ts` i treści w `src/pages/blog/[slug].astro`.

## Checklista

- Tytuł odpowiada na jedno konkretne pytanie odbiorcy.
- Pierwsze 2–3 zdania dają odpowiedź bez długiego wstępu.
- Każda sekcja ma jasny nagłówek H2.
- Tezy techniczne i dane mają wskazane źródło.
- Są przynajmniej dwa naturalne linki do innych podstron Usterki.
- Brief grafiki opisuje informację, a nie tylko dekorację.
- Nie ma sztucznego FAQ, powtórzeń ani słów kluczowych dodanych na siłę.
