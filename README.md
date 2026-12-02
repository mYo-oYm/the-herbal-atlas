# 本草之间 · The Herbal Atlas

中医药材的交互数字档案。An interactive archive of Chinese medicinal materials.

- 249 source catalogue records and 57 authentic source 3D models.
- First-person herbarium, original cabinet version, specimen folios, visual relationships and knowledge atlas.
- Origin map, local image-classification experiment, documentary queries, sources and AI acknowledgements.
- Chinese / English interface. Uploaded recognition images are processed locally in the browser.

## Public website

https://mYo-oYm.github.io/the-herbal-atlas/

GitHub Pages publishes the prebuilt `docs/` directory from the `main` branch. It needs no backend service. The default view is the public exhibition; add `?view=studio` to open the local editing interface.

## Run locally

```sh
npm ci
npm run dev
```

## Rebuild the public site

```sh
DEPLOY_BASE=/the-herbal-atlas/ npm run build
npm run pages:bundle
```

Commit the updated source and `docs/` directory. GitHub Pages then serves the new static build. `vite.config.js` and the finalizer account for both module assets and local paths stored in public JSON. Do not open `index.html` directly with `file://`.

## Source and publication notes

The `public/` folder contains website assets; `docs/` contains their published copies. Identical binary assets share Git blob storage. Raw research downloads, training image collections, local backups, browser storage and private working notes are not included.

For the public edition, 325 thumbnails/map-label images are losslessly encoded as WebP; visible RGB and all alpha values were checked against originals. The 177 full herb-cutout display images use 2048px WebP Q94 derivatives, with no crop or generated anatomy. Full-resolution originals remain in the local research project. Geometry and original model textures are unchanged. See the [publication manifest](public/data/publication-assets.json).

The original preprocessing audit and scientific-feature data remain attributed snapshots. Display resizing and re-encoding change file hashes and can change raster values. Analytical vectors retain their original source-feature provenance. The public manifest records both original and published hashes.

## Data, models and acknowledgements

See the [About page](https://mYo-oYm.github.io/the-herbal-atlas/#about) and [ATTRIBUTION.md](ATTRIBUTION.md). This project uses third-party source records, images, fonts and models under their respective terms; no blanket open licence is granted over those materials.

The active image classifier was trained on the official Teachable Machine website and exported on 2 December 2026. It achieved 272/400 (68.00%) top-1 and 365/400 (91.25%) top-3 on the withheld phone test. Its original TensorFlow.js export is saved in `public/models/learning/tm-web-20261202/`; the 20-class mapping, SHA256 provenance and evaluation are retained. The original atlas baseline achieved 205/400 (51.25%) top-1 and remains unchanged for the archived feature relationships and local baseline retraining. The two encoders are not mixed. This is not accuracy across all 249 archive entries. Traditional uses are documentary records; the site is not an identification or clinical decision system.

ChatGPT assisted with the website’s information architecture and copy development. Codex assisted with implementation, scene construction, data-processing scripts, debugging and automated checks. The creator directs the project and its visual decisions.

Classifier regression check: see [tests/README.md](tests/README.md) and run `npm run test:recognition-release` with the held-out source image supplied through `TM_TEST_PHOTO`. Raw training and evaluation photographs remain external dataset inputs.
