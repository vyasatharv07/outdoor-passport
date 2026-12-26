# Outdoor Passport

A local-first outdoor adventure journal and geographic storytelling project by **Atharv Vyas**.

The long-term vision is to explore, collect, relive and share outdoor adventures through a digital passport and cinematic 3D films. Development follows the roadmap sequentially, with concept explanations and understanding checks before advancing.

## Current status — Milestone 1, Step 02

The first prototype is a static **Half Dome terrain and reconstructed-route study**. It combines public USGS elevation, USDA NAIP aerial imagery, and OpenStreetMap trail geometry. It is not a recorded hike or navigation tool.

Implemented:

- Local 10 × 10 km terrain package in WGS84 / UTM zone 11N.
- Aerial, shaded relief, and wireframe views.
- Connected Half Dome route via the Mist Trail; approximately 23 km round trip.
- Landmark viewpoints, terrain coordinate/elevation inspection, and elevation profile.
- Adjustable vertical exaggeration and route display clearance.
- Source attribution, downloadable reconstructed GPX, and accuracy diagnostics.

Not implemented: personal imports, photography, cinematic playback, video export, passport collections, accounts, or cloud storage. Step 03 requires the user's confirmation and authorization.

## Run locally

Use Node.js 24 or newer (development used Node 26) and npm.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173. The server binds only to localhost. The prepared public sample is included, so ordinary viewing does not need geographic API requests or credentials.

```sh
npm test
npm run data:check
npm run build
```

Automated Chrome checks passed for the WebGL scene, surface/camera controls, route visibility, exaggeration, dialogs, profile selection, narrow layout and absence of external requests. The desktop render was visually inspected. These checks do not establish surveyed accuracy.

Run `node tools/browser-check.mjs` with the dev server running and Google Chrome installed to repeat browser checks. Screenshots are saved under ignored `test-results/`.

## How to inspect the scene

1. Start at **Overview**, then compare **Aerial**, **Relief**, and **Mesh**.
2. Select landmarks or click terrain to inspect coordinates and DEM heights.
3. Use **Top down** to compare mapped route placement with imagery.
4. Change vertical scale: measured elevations remain unchanged.
5. Open **Sources & limitations** and **View accuracy checks**.

The line follows the same triangles as the displayed terrain. A 3 m default lift reduces depth-buffer flicker; it is not a change to source coordinates. Terrain cannot faithfully represent bridges, cables, vertical overhangs, or every trail stair.

## Data provenance and accuracy

The route is reconstructed from 13 connected OSM ways using explicit Mist Trail via-points. Its GPX contains no invented timestamps or elevations. The elevation profile is derived separately from the DEM. Reported distance is a spherical horizontal-distance estimate, not a recorded activity measurement.

The terrain has 769 × 769 samples at approximately 13 m spacing; imagery has 4,000 × 4,000 pixels at 2.5 m spacing. These are display sampling resolutions, **not accuracy guarantees**. The USGS elevation catalog identifies NAVD88; OSM landmark elevation tags do not specify a comparable vertical reference. Differences remain visible for review.

See [asset licensing](docs/asset-licensing.md), [architecture](docs/architecture.md), [testing](docs/testing.md), and the bundled `public/demo/half-dome/source-catalog.json`.

## Rebuild the sample data

Ordinary development uses the checked-in assets. To acquire fresh public sources, run:

```sh
node tools/download-raster.mjs
curl -fSL --max-time 110 'https://api.openstreetmap.org/api/0.6/map.json?bbox=-119.575,37.711,-119.485,37.775' -o .cache/source/osm.json
npm run data:prepare
npm run data:check
```

Downloads are cached in `.cache/source`. Service availability and source datasets can change; cached exports and the committed sample preserve the current prototype. Inspect refreshed source metadata before replacing the sample. Public providers can observe the requested area during acquisition. No personal media is sent.

## Project layout

```text
src/geography/     Coordinate conversion and exact terrain sampling
src/rendering/     Three.js scene and inspection controls
src/components/    Viewer, elevation profile, interface icons
tools/            Public data acquisition, preparation and checks
tests/            Coordinate and terrain interpolation tests
public/demo/      Redistributable public geographic sample only
docs/             Architecture, licensing, testing and phase notes
```

## Privacy and ownership

Keep personal files in `data/private/`, which is ignored by Git. Never place personal media in `public/`: Vite copies that directory into the build. Credentials, caches, build output and exports are ignored. No telemetry, account or cloud backend is included.

Application source has no public open-source license selected yet. Dataset permissions are separate: USGS/NAIP public-domain material and OSM-derived geographic data under ODbL 1.0. Preserve attribution and dataset obligations when sharing.

## Roadmap and learning

See [ROADMAP.md](ROADMAP.md) for the numbered checklist, [CHANGELOG.md](CHANGELOG.md) for changes, and [Step 02 notes](docs/step-02.md) for learning questions and current limitations.
