# ProFence

Astro + Tailwind landing page based on the ProFence Figma design. Scaffold originally copied from UsterkaLP.

```sh
npm ci
npm run dev
```

Validation: `npm run build`, `npm run check`.

Implemented: responsive home page, brand identity, original local design assets and fonts, investor page, menu, FAQ and quote form.

Quote form currently prepares an email in the user's email client (mailto). Automatic lead capture / sending is not connected.

See `docs/profence-implementation.md` for design sources, known differences and pre-launch work. Legacy Usterka routes and helpers are still present in the copied scaffold and must not be published as ProFence content.

Firebase Hosting project: `profence-lp` — https://profence-lp.web.app

```sh
SEO_SITE_URL=https://profence-lp.web.app npm run build
node scripts/prepare-hosting.mjs
npx firebase-tools deploy --project profence-lp --only hosting
```

`firebase.json` publishes only the prepared ProFence pages and their assets. The current draft retains `noindex, nofollow`.
