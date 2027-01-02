# Outdoor Passport

A local-first outdoor adventure journal and geographic storytelling project by **Atharv Vyas**.

The long-term vision is to explore, collect, relive and share outdoor adventures through a digital passport and cinematic 3D films. Development follows the roadmap sequentially, with concept explanations and understanding checks before advancing.

## Current status — Step 03 example film implemented

The prototype is a **Half Dome terrain and reconstructed-route study**, now with a distance-based animation preview. It combines public USGS elevation, USDA NAIP aerial imagery, and OpenStreetMap trail geometry. It is not a recorded hike or navigation tool.

Implemented:

- Local 10 × 10 km terrain package in WGS84 / UTM zone 11N.
- Aerial, shaded relief, and wireframe views.
- Connected Half Dome route via the Mist Trail; approximately 14.3 mi (23 km) round trip.
- Landmark viewpoints, terrain coordinate/elevation inspection, and elevation profile.
- Adjustable vertical exaggeration and route display clearance.
- Source attribution, downloadable reconstructed GPX, and accuracy diagnostics.
- Smooth camera approach, angled side view during traveler follow, and summit close-up; orbit, pan, or zoom without stopping playback.
- A 30-second timeline with progressive outward-route reveal and a moving marker.
- Play/pause, seek, restart, replay, 0.5×/1×/2× preview speed and full-route inspection.
- Local photo import, draggable trail-snapped pins, placement confirmation/undo, and timed photo previews.
- Three bundled CC0 example photographs with source records and illustrative landmark associations.
- A complete 30-second, 1080 × 1920, 30 fps H.264 MP4 example with titles, route statistics, photo moments and credits.

Not implemented: GPX import, persistent photo/adventure storage, custom-project video export, passport collections, accounts, or cloud storage. The Step 03 example has been rendered and verified; physical-phone playback and user acceptance remain open.

## Try route playback

Press **Play** below the terrain. Seconds 0–5 approach the start, 5–25 follow the moving marker along the ascent, and 22–25 zoom toward the summit, and 25–30 hold that close-up. Seek to 15 seconds to see the marker halfway along the route's distance. The map shows the outward route only during preview; the sidebar's 23 km statistic still describes the full mapped round trip. Timing is illustrative, not recorded hiking speed.

Orbiting, panning, and zooming keep playback running and preserve your view as the route advances. **Resume camera path** restores automatic angles and summit zoom. Seeking and choosing a preset camera view still pause playback. **Full route** returns to static inspection. Playback never starts automatically and pauses when the page is hidden or a dialog opens. Preview speed changes how quickly you watch the timeline, not its duration. See [Step 03 lesson and progress](docs/step-03.md).

## Choose camera angles

Scrub to a point, drag to choose the viewing direction, optionally scroll to set zoom, then click **Save angle here**. Add another angle farther along the trail: playback smoothly blends between the saved views while tracking the traveler. Click a saved time to preview it; × removes it. Saving again at the same time replaces that view.

Angles are stored locally in this browser for the Half Dome demo. Opening views attach to 5 seconds and ending views to 25 seconds. The final 15% of the ascent automatically zooms toward the known Half Dome summit while retaining the chosen direction. This prototype does not yet detect multiple summits on arbitrary imported routes. Terrain clearance can raise the camera above the requested position.

## Place photographs

Use **Add photos** below the playback controls (JPEG, PNG or WebP, up to eight files). Select a photo and drag its numbered pin on the dedicated placement map. The proposed pin snaps to the closest trail segment; **Confirm placement** accepts it. Nearby alternate sections and the **Adjust along trail** slider help resolve switchbacks. Snaps over 100 ft show a warning. Keyboard arrows also move the pin.

**Preview photo moment** jumps the 3D preview to its assigned time. Confirmed photos fade in and out around that route position; overlapping moments show the closest photo, with import order breaking ties. Cancel leaves a previous placement intact; Undo restores the preceding placement. Photos and drop coordinates stay local in this session, and refreshing clears them. Originals are unchanged, no GPS metadata is inferred, and there are no uploads. The browser keeps only bounded local previews; persistent libraries belong to later steps.

## Render the finished example

In **Half Dome, in thirty seconds**, click **Render example MP4**. Encoding stays on this computer. When it finishes, play the video and use **Download 30-second MP4**. This uses the bundled photos and default camera path; it deliberately does not claim to export session edits. A browser with 1080p H.264 encoding is required (verified in desktop Chrome); unsupported browsers receive an error, and exports can be cancelled and retried.

To reproduce the validated local artifact with the dev server running, use `npm run film:check`. It saves `exports/half-dome-outdoor-passport.mp4` and validation metadata, both ignored by Git. The app can regenerate the example after a fresh checkout; no personal data or rendered videos are committed. Photo credits are in [asset licensing](docs/asset-licensing.md) and `public/demo/half-dome/photos/sources.json`.

**Film timeline:** 0–5s opening approach, 5–25s distance-based ascent with three photo moments, 25–27s summit detail, 27–30s credits. The 30 seconds are film time, not a measured hike duration. No audio track is included.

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
src/timeline/      Pure time-to-distance evaluation and preview clock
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

## Measurement units

Imperial (miles and feet) is the default. Use the **Units** menu to switch to metric (kilometers and meters); the browser remembers your choice. Route statistics, elevation profiles, photo placement, inspection and film captions share this preference. A video keeps the units selected when rendering starts; render again to change an existing video. Source coordinates and geographic calculations retain their original units internally.

Photo moments now appear as compact trail-anchored cards with a connecting line and a smooth lift/fade. Load the example photos and select **Preview photo moment** to inspect one, or play the route to see the reveal. The generated example MP4 includes this treatment too.
