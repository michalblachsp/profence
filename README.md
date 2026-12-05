# ProFence

Serwis ProFence w Astro i Tailwind CSS: strona główna, oferta dla inwestorów, kalkulator, kontakt, poradnik i dokumenty prawne.
Domena kanoniczna: **https://profence.pro**.

```sh
npm ci
npm run dev
```

Weryfikacja: `npm run check`, `npm test`, `npm run build`, `npm run check:seo`.
Build generuje grafiki Open Graph. Test SEO sprawdza wszystkie gotowe strony, metadane, JSON-LD, mapę i odwołania do plików.
Testy przeglądarkowe: `scripts/check-fence-calculator.mjs` i `scripts/check-rwd.mjs`.

Formularze kontaktu i kalkulatora wysyłają zgłoszenia przez `/api/inquiry` do Cloud Functions. Zapis w Firestore poprzedza wysyłkę SMTP do obsługi i klienta; kolejka ponawia niedostarczone maile. Konfiguracja i wdrożenie: [functions/README.md](functions/README.md). Pomiar GA4 i Clarity działa po uzyskaniu zgody.

## Build i publikacja

Domyślny build produkcyjny umożliwia indeksowanie i używa wyłącznie `https://profence.pro` jako adresu kanonicznego.

```sh
npm run prepare:hosting
npx firebase-tools deploy --project profence-lp --only hosting
```

Przed pierwszą publikacją produkcyjną domena musi mieć działający DNS i poprawny certyfikat HTTPS.
`firebase.json` publikuje zawartość `output/firebase-profence`, przygotowaną i zweryfikowaną z aktualnego buildu.

Wersja robocza bez indeksowania:

```sh
SEO_ENV=preview npm run prepare:hosting
```

Dev automatycznie używa `noindex`. Preview ma `noindex, follow`, pustą mapę i nie reklamuje mapy w robots.txt.
Przed publikacją produkcji należy ponownie wykonać zwykłe `npm run prepare:hosting`.

Szczegóły: [techniczne SEO/GEO](docs/seo/2026-12-05/techniczne-seo-geo.md), [informacje wdrożeniowe](docs/profence-implementation.md).
