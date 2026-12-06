# Claudia Coffee standalone drinks menu

Production: https://claudiacoffee-menu.vercel.app/

## Structure

- `menu.json`: all products, localized names, prices, active season and business details.
- `translations.js`: interface copy in English, Czech and French.
- `photos.js`: product photo mappings by exact English product name.
- `assets/photos/`: optimized images stored directly in GitHub.
- `assets/logo.svg`: independent local logo.
- `src/styles.css`, `src/menu.js`, `src/render.mjs`: design, optional interactions and shared HTML renderer.
- `scripts/build.mjs`: produces static HTML pages in `dist/` for EN, CZ and FR.
- `scripts/test.mjs`: menu regression checks.

## Local development

Node.js 22+ is sufficient. No database or dependencies.

```sh
npm test
npm run build
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. Vercel runs tests and builds on each main deployment.

## Add a photo

1. Save a sharp original as WebP (around 800 x 800 pixels; avoid upscaling).
2. Upload it to `assets/photos/`, e.g. `cappuccino.webp`.
3. Edit `photos.js`:

```js
export const PRODUCT_PHOTOS = Object.freeze({
  "Cappuccino": "/assets/photos/cappuccino.webp",
});
```

Only mapped products show a photo, shared across all three languages. Tap the thumbnail for the larger view. The build rejects missing files and unknown product names.

## Menu maintenance

Edit prices and names only in menu.json. Keep `null` for unconfirmed prices. Switch `season` from `autumn` to `spring` when Claudia confirms the spring/summer list. Business hours are regular hours from the previous website; confirm holiday exceptions separately. Each language works without JavaScript; search and image previews are optional enhancements.
