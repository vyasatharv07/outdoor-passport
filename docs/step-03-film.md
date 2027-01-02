# Step 03 — Finished example film checkpoint

## Deliverable and status

The example implementation is complete and has produced a real playable MP4. Physical-phone playback and user acceptance are still open; no phone test is claimed. No dashboard or public deployment has been started.

- Artifact: `exports/half-dome-outdoor-passport.mp4` (generated, ignored by Git; approximately 25 MiB).
- Validation: `exports/half-dome-validation.json`.
- Verified: exactly 30 seconds, 1080 × 1920, H.264/AVC, 900 video frames, average 30 fps, no audio track.
- Content: opening title, oblique 3D approach and follow, distance-based route reveal, three illustrative photo moments, summit detail, source-qualified statistics, and final credits.
- Example sources: Tommy Lisbin, Matt Thornhill and Christoffer G. Thomsen, CC0 1.0, obtained from Wikimedia Commons with a saved source catalog. These are not photos from a recorded user hike.

## Reproduce

1. `npm ci`, then `npm run dev`.
2. Use **Render example MP4** in the app, or run `npm run film:check` in another terminal with local Chrome installed.
3. The UI provides progress, cancellation, retry, video playback and MP4 download. `film:check` additionally saves the local artifact and validates it.
4. `npm run photos:prepare` is optional: the three licensed images are already bundled. It requires internet access to regenerate those assets; preview and export do not.

## Concepts and implementation

Rendering creates pixels; encoding compresses those pixels; muxing places the encoded frames in the MP4 container. The exporter evaluates the existing route/camera functions at `frame / 30`, composites terrain and titles/photos/credits into one 1080 × 1920 canvas, then awaits encoding of each frame with a duration of `1 / 30`. It renders 900 frames, so elapsed computer time does not change the resulting film duration. Awaiting each frame bounds encoder backpressure.

An isolated TerrainScene renders synchronously at device pixel ratio 1. It does not mutate the interactive scene or use the live playback clock. Its normal animation-frame/label work is disabled after entering export mode. Film composition includes the visible content explicitly; it does not rely on screen recording to capture DOM overlays.

Mediabunny 1.66.8 supplies H.264 encoding integration and MP4 muxing through browser WebCodecs. It is dynamically imported so export code is not loaded on initial viewing. Unsupported encoding is reported before terrain allocation. Cancellation and failure release the export scene and encoder; completed result URLs are revoked on replacement/unmount. No camera/microphone access, uploads or server rendering are used.

## Timeline and honest statistics

0–5s: title and approach. 5–25s: outward ascent, with 3-second photo windows centered on the mapped Vernal Fall, Nevada Fall and Half Dome associations. 25–27s: summit detail. 27–30s: credits.

The overlay distinguishes 7.1 mi mapped outward route from 14.3 mi mapped round trip by default (11.5 km and 23.0 km in metric). Elevation is derived from the DEM. It does not invent hiking duration, activity timestamps, surveyed accuracy or exact photo capture coordinates. The export is the curated example using default cameras and bundled photos; exporting arbitrary session edits belongs to subsequent editor work.

## Validation and review

- 29 unit tests pass, including exact frame count, all three source records and photo timing.
- Dataset validation and production build pass. Existing main-bundle advisory remains; encoder code is a separate lazy-loaded chunk.
- Chrome validates cancellation during active encoding and successful retry/export/download.
- The actual encoded MP4 is parsed to verify codec, dimensions, duration, 900 packets, 30 fps and absence of audio.
- Chrome decodes and seeks to opening, each photograph, the ascent and credits. Decoded images were visually inspected; caption/statistics overlap and credit ghosting were corrected before the final render.
- Playback advances in the video element. Narrow viewport layout, existing camera/manual-photo workflows and no external requests pass.
- A physical phone, Safari encoding and lower-memory devices have not been tested. Geographic alignment review remains a separate Step 02 limitation.

## Files, technology and next step

Created `ExampleFilm.tsx`, `film/composeFilm.ts`, `film/exportFilm.ts`, `photos/demoPhotos.ts`, film tests, photo preparation and film-check scripts, three local images and provenance records. Updated TerrainScene, PhotoStudio, App, styles, dependency lockfile and project documentation. Added Mediabunny under MPL-2.0; no service account, paid service or recurring charge.

The next numbered step is Step 04: design the dashboard/passport interface. First inspect the example on a phone and confirm the Step 03 checkpoint. Keep the original sequential teaching workflow; this deliverable does not imply acceptance or authorization for public hosting.

The Units menu controls film captions as well as the app. Each render keeps its starting preference. `FILM_UNITS=metric node tools/film-check.mjs` validates a separate metric artifact; the normal command produces the imperial example.
