# Fonty używane na stronie

Podzbiory oryginalnych fontów z `public/fonts/`, generowane przez `scripts/prepare-fonts.py`.
Zachowują alfabet łaciński (w tym polskie znaki), rozszerzony alfabet łaciński, interpunkcję,
symbole walut i strzałki. Skrypt sprawdza obecność wszystkich polskich liter.

Licencje i informacje o autorach: `public/fonts/Manrope-OFL.txt` i `public/fonts/SourceSerif4-OFL.txt`.
Oryginały pozostają bez zmian. Importy w CSS i layoucie kierują na te same pliki;
Vite nadaje im nazwy z hashem w `/_astro/`, objęte istniejącym rocznym cache immutable.
Nie należy zmieniać URL preload niezależnie od pliku używanego przez CSS.

Regeneracja po zmianie fontów (nie jest potrzebna do zwykłego buildu):

```sh
uv run --with 'fonttools[woff]==4.69.1' python scripts/prepare-fonts.py
```
