# Wdrożenie poprawek — 5 grudnia 2026

- Wszystkie 13 artykułów korzysta z nowego modelu materiałów wizualnych: typ prezentacji, opisy zdjęć, podpis, etykiety porównań. Usunięto stare przypisania okładek.
- Furtka i brama pokazują właściwe produkty. Montaż, pomiary, wycena, zestawienia kolorów, porównanie materiałów i warstwa zewnętrzna mają osobne ilustracje SVG. Schematy są oznaczone jako poglądowe, bez deklarowania niezweryfikowanych parametrów produktów.
- Układ poziomy/pionowy oraz sztachety/przęsła pokazują dwa warianty obok siebie. Pięć powierzchni ma wspólną planszę z etykietami.
- Produktów i schematów nie przycina object-fit:cover. Zdjęcia mają warianty WebP, srcset, sizes i wymiary zapobiegające przeskokom układu.
- Skrócono okładki i odstępy; dodano zwijany spis treści na telefonie. Moduł montażu ma własny wariant artykułowy i działa w jednej kolumnie.
- Całe strony katalogowe zastąpiono czytelnymi widokami produktów, pozostawiając linki do pełnych stron katalogu i schematów.
- Panel prywatności na telefonie zmniejszono typograficznie i przestrzennie, zachowując tekst i wszystkie opcje. Przy 390 px szerokości zajmuje około 239 px wysokości zamiast około 382 px.

## Weryfikacja

39 widoków artykułów (1440, 390 i 320 px): brak poziomego przewijania i uszkodzonych obrazów. Sprawdzono rozwijanie spisu treści, przejście do sekcji, odrzucenie analityki i wyszukiwanie na liście poradnika. Podsumowania zaczynają się na wysokości około 833–955 px. Kontrola typów i build przeszły. Zrzuty i pomiary znajdują się w tym katalogu.

Zmiany dotyczą lokalnego projektu. Nie wykonano publikacji na hosting. Obrazy produktowe pochodzą z dostępnych materiałów; ich kompresja nie zwiększa szczegółowości oryginału.
