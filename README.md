# Claudia Coffee standalone drinks menu

Production: https://claudiacoffee-menu.vercel.app/

## Add a product photo

1. Prepare an original photo, preferably a sharp square crop around 800 x 800 pixels, saved as a reasonably compressed WebP. Do not upscale small originals.
2. Upload it to `assets/photos/` in this repository, using a lowercase filename such as `cappuccino.webp`.
3. Edit `photos.js` and add a mapping with the exact English drink name, for example:

```js
const PRODUCT_PHOTOS = Object.freeze({
  "Cappuccino": "/assets/photos/cappuccino.webp",
  "Matcha Latte": "/assets/photos/matcha-latte.webp",
});
```

4. Commit both changes to main. Vercel deploys automatically. Verify the photo in EN, CZ and FR.

The mapping uses the canonical English name even when the visible name is localized. Missing or unconfigured photos do not create empty placeholders. Photos are loaded lazily. The logo is stored locally so the menu does not depend on the older website.
