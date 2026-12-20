# Tết Đông Hồ Tarot — Tra Cứu Lá Bài

A small Next.js (static export) site for looking up Lunar New Year messages from the 78-card Đông Hồ goat tarot deck. Enter a number (0–77) or draw at random; the card flips over and shows its reading.

Live: https://hongphuc-pham.github.io/ITPA2027-Tet/ · Deep link: `?card=19`

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in out/ (served under /ITPA2027-Tet)
```

## Structure

```
src/app/            layout, page, global styles (design tokens)
src/components/     TetScene (layered parallax background), CardStage (3D flip),
                    SearchBar, Reading, Ornaments (woodcut SVGs + icons)
src/data/tarot.json card meanings & messages (edit text here)
src/lib/tarot.ts    data helpers, image paths, input validation
public/cards/       00.webp … 77.webp + back.webp
public/images/      tet-frame.webp (background print)
docs/design-system.md
scripts/convert-images.mjs  regenerates public/ assets from the raw Stitch export
```

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds and publishes to GitHub Pages.
One-time setup: repo **Settings → Pages → Source: GitHub Actions**.
If the repo is renamed, update `basePath` in `next.config.ts`.
