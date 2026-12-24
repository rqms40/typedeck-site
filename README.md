# Typedeck website

The website, privacy policy and support page for Typedeck, a font pairing studio for iPhone and iPad.

Live at https://typedeck-app.vercel.app

Plain HTML, CSS and JavaScript with no build step. `app.js` runs the page and `letters.js` draws the 3D letters with WebGL. Each file in `letters/` is one letter, shaped from that font's outline.

A push to `main` publishes it on Vercel. To preview it:

```bash
npx vercel dev
```

## Licences

The fonts in `fonts/` use the SIL Open Font License 1.1. Their copyright notices and the licence are in `fonts/OFL.txt`. Most are cut down to Latin characters. Fonts with a Reserved Font Name are only recompressed. The 3D letters in `letters/` and `img/` are drawn from these fonts.

The shuffle icon is from Hugeicons, under the licence in `img/hugeicons-license.txt`.

The App Store badge in `img/app-store.svg` is Apple’s, used unmodified under its marketing guidelines.

Everything else is © 2026 Mark David Prado.
