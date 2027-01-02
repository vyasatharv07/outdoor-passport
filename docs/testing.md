# Testing

`npm test` checks coordinate validity, UTM round trips, spherical distances, pixel-center placement, triangle interpolation, out-of-bounds handling, missing heights and route splitting at triangle edges.

`npm run data:check` checks every DEM sample, route coverage, source-way connectivity, monotonically increasing distances, absence of invented GPX timestamps/elevations, coordinate round trips and quarter/midpoint agreement between draped segments and terrain.

`npm run build` checks TypeScript and the production bundle.

## Browser acceptance checklist

- Start `npm run dev` and open localhost:5173 in a WebGL2-capable browser.
- Confirm imagery and the terrain mesh display without console errors.
- Test orbit, zoom, all camera buttons, all surface modes and landmark selection.
- Click terrain and move the elevation-profile slider.
- Toggle route/landmarks; verify vertical scale and route lift controls.
- Open/close all dialogs with pointer and keyboard; download sample GPX.
- Check narrow-screen layout and reduced-motion settings.
- Confirm the network panel shows no third-party requests during ordinary viewing.
- Visually compare landmark and route alignment; document discrepancies (user review pending).

Numerical consistency does not establish surveyed geographic accuracy. Physical-phone playback and GPU-memory benchmarking remain unverified; later sections describe local browser and encoded-film checks.

## Verification results

Production build, 14 unit tests and full dataset validation passed. Automated Chrome checks passed for scene loading, all surface/camera modes, route visibility, exaggeration, dialogs, profile selection, narrow-screen overflow and no external requests. Desktop screenshot inspected. Direct terrain-click picking, GPX download interaction, reduced-motion mode and exhaustive keyboard behavior still need manual review. A non-blocking bundle-size warning remains; the renderer is approximately 275 KB gzipped together with the app.

## Route playback verification

Timeline tests cover uneven spacing, endpoint holds, invalid data, backward seeking and terrain agreement at all 900 planned frame times. Browser checks additionally cover 0/50/100% seeks, pause, replay, 2× preview speed at the end, and restoring full-route inspection. These are preview checks, not encoded-video tests.

## Manual camera during playback

Browser checks exercise left-drag orbit, right-drag pan and wheel zoom while the film advances. They verify a stable camera-to-target offset after input, continued camera translation, Resume camera path without pausing, and explicit Pause still freezing time. Local animation-frame intervals are recorded in ignored `test-results/camera-interaction-timing.json`; this is a short local responsiveness check, not a claim about physical phone performance.

## Photo placement checks

Run `node tools/photo-check.mjs` with the local dev server running. It uses the existing licensed aerial image as a named test fixture, not as an alleged personal photograph. The check imports three previews and exercises real pointer drop/snapping, confirmation/cancel, a distant-drop warning, keyboard adjustments, the route-distance slider, photo timing inside the 3D view, playback with photos loaded, undo/removal, refresh clearing and narrow layout. It rejects external requests. Screenshots remain under ignored `test-results/`; no user media is added to Git.

## Encoded example film

`npm run film:check` requires local Chrome and the dev server. It cancels an active render, retries, saves the MP4, parses its track/packet metadata, verifies 30 s / 1080 × 1920 / 900 frames / 30 fps / AVC / no audio, decodes six selected positions and checks actual playback. It also verifies bundled illustrative photo loading and narrow layout. The artifact and decoded screenshots are ignored by Git. Physical-phone acceptance is a separate manual check.

## Measurement preference

The suite now includes 33 unit tests, including exact mile/foot conversion, inverse conversion, preference defaults and imperial/metric film composition. `node tools/units-check.mjs` verifies both systems across statistics, profiles, inspection, photo placement, accuracy and export labels; it checks that changing units leaves route position unchanged, survives refresh and fits a 390 px viewport. `FILM_UNITS=metric node tools/film-check.mjs` generates and validates a separate metric video.

## Trail photo reveal

`node tools/photo-moment-check.mjs` checks compact card dimensions, anchor movement during camera orbit, a narrow viewport and reduced-motion rendering. The suite now has 35 tests including deterministic reveal easing and frame bounds. The photo workflow regression and regenerated imperial MP4 both pass; decoded photo frames were visually reviewed.
