# Zasoby szablonów

`email/`: ikony pobrane z Figma ProFence (węzły `19:3691`, `19:3817`). Oryginalne SVG są zachowane; PNG ikon to rasteryzacja Sharp przy 288 DPI, bez zmian kształtu i koloru, do obsługi CID w klientach pocztowych. Portret Michała Błacha pochodzi z `public/profence/contact.webp` (zdjęcie używane w sekcji Kontakt i profilu autora). Przekonwertowano go do PNG bez kadrowania i retuszu, aby działał jako obraz CID w mailach.

`fonts/`: Manrope Regular i Bold z istniejącego `public/fonts/profence-font-0.woff2` / `profence-font-3.woff2`. TTF to bezstratne rozpakowanie WOFF2 przez FontTools (`TTFont`, `flavor=None`, `save`); potrzebne ze względu na błąd subsetowania skompresowanych glifów w FontKit. Licencja OFL znajduje się obok fontów. PDF nie pobiera żadnych zasobów z sieci.
