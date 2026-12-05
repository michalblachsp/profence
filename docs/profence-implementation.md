> Aktualizacja 2026-12-05: formularze zostały przepięte z mailto na Cloud Functions i kolejkę Firestore. Aktualny opis konfiguracji, potwierdzeń, załączników i ponawiania wysyłki: `functions/README.md`. Starsze wzmianki o mailto poniżej opisują historię wdrożenia.

# ProFence — implementation notes

## Design source

- Brand identity: https://www.figma.com/design/5IO9Nx6mE9Do1xyIROFeSp/ProFence?node-id=1-9
- Landing page: https://www.figma.com/design/5IO9Nx6mE9Do1xyIROFeSp/ProFence?node-id=4-2
- Individual section responses were used to implement native Astro components, with responsive grid/flex layouts and semantic headings, links, details and form fields.
- Original Figma SVG/PNG assets are stored in public/brand/landing. Mapping: src/data/profence-assets.json. SVG intrinsic dimensions: src/data/profence-svg-sizes.json.
- Fonts: locally hosted Manrope 400–800 and Source Serif 4 Italic 500.

## Working behavior

- Responsive menu, section navigation, FAQ accordion, optional form fields, model preselection, gate selection, full-size gallery image links.
- Form validates input and prepares a mailto message addressed to m.blach@sppro.io. It does NOT send mail, save leads or claim successful submission. User must send the prepared message in their email client.
- Dedicated investor page at /dla-inwestorow.
- ProFence has dedicated consent-gated GA4 and Clarity analytics in the shared Layout.
- Production builds use the confirmed canonical domain https://profence.pro and allow indexing. Development and explicit SEO_ENV=preview builds remain noindex. See docs/seo/2026-12-05/techniczne-seo-geo.md.

## Intentional differences / work remaining before launch

- Figma legal/company placeholders were omitted; supply verified business details, privacy policy and sales/warranty terms before publication.
- Undefined installation and warranty promises replaced by neutral wording requiring individual confirmation.
- Source design form expanded into real accessible controls; transparent mailto explanation replaces simulated server submission.
- Product CTAs currently select a model in the quote form. Full model catalog pages remain future work.


## Updated first two sections (Figma 10:652)
Implemented 10:653 (menu and hero) and 10:720 (model tabs). Hero typography and copy retain the user's approved changes: no WPC in H1, Manrope throughout, caramel Twojego, updated subhero without bold. New hero/model images and 12px check icon come from this design; existing exact logo and 16px help icon are reused. Other tab panels use the existing model data. Hero dimensions transfer into the full quote form; tabs support arrows, Home and End. Remaining sections unchanged.

## Calculator — Figma 10:1720
Route `/kalkulator` implements the five configuration sections, live size/area and selection summary, accessible radio groups, synchronized number/range inputs, wicket count, gate, postal validation and mailto inquiry. Header and price-section CTA link to it. Original Figma SVG assets are local in `public/brand/calculator`.
User authorized provisional Figma rates: 10,941 PLN net for 45 m² and 1,550 PLN net per wicket. `src/data/fence-pricing.ts` is the replaceable configuration. All models share a provisional area-based rate; VAT 23% is displayed. Gate, delivery, installation and foundations excluded explicitly. Invalid dimensions/count hide prices. Mailto includes the provisional estimate and limitations. Files must be attached manually; no email/upload backend.

## Surfaces and materials — Figma 10:1329 and 10:1551
Replaced the existing sections without duplication. Surface cards use the exact rectangular images from Figma, per the latest request for an unchanged layout. Selection updates the quote form and summary bar. Materials layout uses original local Figma SVGs, responsive benefit cards, protective-layer diagram and wood comparison.

## Latest landing updates
Colors (10:891), purchase process (10:1012), contact (10:1049) and investor callout (10:1082) now use the new Figma layouts. Contact/process SVGs and portrait are local assets. The process installation placeholder is replaced with the existing factual statement about individual agreement.
The bottom home quote form was removed. Quote links now go to `/kalkulator`; model, gate and selected surface are carried in validated query parameters. Calculator includes a surface selector and puts the selection in the summary and mailto. Gallery uses catalog hero/open/brown/dark images with matching captions.

## Analytics — 2026-12-05

- GA4 account SPProducts (377238613), property ProFence (567389009), web stream 16482332395, measurement ID `G-F8EKWQ3239`. Reporting timezone Poland; currency PLN. Industry Home & Garden; initial company-size setup assumption 1–10 employees.
- Clarity project ProFence: `zo15jk1b3x`, https://clarity.microsoft.com/projects/view/zo15jk1b3x/dashboard.
- Original website stream: https://profence-lp.web.app. Tags allow profence.pro, www.profence.pro and the two Firebase aliases after consent. Update the GA4 stream URL in the provider console after the domain migration.
- `src/components/analytics/ProFenceAnalytics.astro` loads both providers only after explicit analytics consent. Advertising consent stays denied. The choice lasts 180 days; the footer settings button allows withdrawal, which clears first-party analytics cookies and reloads without tags.
- GA4 collects page views and enabled enhanced scroll/video/download events; automatic outbound links, site search and form interactions are disabled. `contact_click` includes only phone/email category. Mailto preparation is not reported as a successful lead. Explicit page location/referrer omit query strings.
- Clarity masks forms using `data-clarity-mask`. No form values are sent as custom events.
- Validation: build, Astro/TypeScript check, and `node --test tests/profence-analytics.test.mjs` (consent, revocation, persistence, expiry, host restriction, unavailable storage).

## Section order — 2026-12-05

Reordered the home page in DOM order: hero, compact investor link, WPC introduction/benefits, models, gallery, colors, surfaces, gates, price, system parts, material comparison, mounting, purchase process, FAQ, final contact. Split the existing material section so the detailed comparison remains near specifications. The full investor banner became an early compact link; final contact now offers configuration and phone contact.

Investor page: hero, uses, scope, configuration, material, process, FAQ, checklist and contact/form grouped under `#zapytanie`. The checklist button targets the existing investor form directly. Existing headings and product copy otherwise remain; the broader proposed SEO rewrite was not part of this reorder.

Validation: `npm run build`, `npm run check` (0 errors/warnings), local Chrome/Playwright checks at 1440px and 390px. Verified section heading order, no horizontal overflow, no duplicate IDs or broken same-page anchors; model tabs, surface selection and gallery open/close work. No production deployment performed.
