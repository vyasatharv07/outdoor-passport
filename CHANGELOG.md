# Changelog

## Trail-anchored photo reveal

- Replaced the fixed bottom photo overlay with compact cards connected to their projected trail positions.
- Added smooth film-time scale/lift/fade, rounded photo frames, subtle shadows and mobile sizing.
- Updated the MP4 composition to use the same placement/easing helpers and current export camera projection.
- Preview anchors track camera movement through render subscriptions without an extra animation loop; reduced-motion preferences suppress lift/scale.
- 35 unit tests, data/build checks, photo workflow checks and actual MP4 validation pass. Physical-phone testing remains open.

## Step 03 — Measurement preference

- Defaulted displayed distances and heights to miles and feet; added a browser-saved metric switch.
- Applied the preference to statistics, profiles, inspection, photo placement and film captions while retaining metric geographic calculations.
- Snapshot export units at render start and label completed videos with their rendered units.
- Added conversion/composition tests and browser checks for preference persistence, unchanged route position and narrow layout.

## Step 03 — Completed example film (implementation checkpoint)

- Bundled three CC0 landmark photographs with creators, source URLs, licenses and retrieval records.
- Added Load example photos without changing personal-import behavior; marked example associations as illustrative.
- Added title/statistics/photo/credits composition and exact-frame local MP4 encoding via Mediabunny 1.66.8 (MPL-2.0), loaded only when exporting.
- Added an isolated export scene, progress, cancel/retry, video preview and MP4 download.
- Generated and verified 30 s / 1080 × 1920 / H.264 / 900 frames / 30 fps with no audio or remote export requests; decoded and inspected six film positions.
- 29 unit tests, dataset checks, production build, camera/photo browser regressions and export validation pass. Physical-phone playback/user acceptance remain pending; dashboard is next, not deployed.

## Step 03 — User-placed photo moments

- Added local JPEG/PNG/WebP previews, capped at eight images, with originals unchanged and no uploads.
- Added pointer/keyboard placement on a dedicated map, nearest-segment snapping, original-drop retention, distant-drop warnings, alternate sections, distance adjustment, confirmation, cancel and undo.
- Added deterministic two-second photo moments inside the 3D preview with fade edges.
- Added four geography/timing tests and a Chrome photo workflow check using existing demo imagery strictly as test fixtures.
- Photos and placements are session-only. No GPS metadata, capture times, sample-photo authorship or exact capture locations are invented.

## Step 03 — Camera direction and interaction

- Added oblique following views, automatic summit close-ups, and locally saved camera-angle keyframes.
- Replaced full-mesh label raycasts with crossed-triangle elevation checks.
- Decoupled orbit/pan/zoom from the playback clock; manual views track route movement without snapping back.
- Added Resume camera path; explicit Pause and preset view navigation retain their behavior.
- Verified 22 unit tests, dataset validation, production build, and Chrome interaction checks.
- Updated roadmap and deployment planning; photos and video export remain unfinished. No deployment performed.

## Step 03 — Route timing and playback

- Added deterministic time-to-distance evaluation, binary search and interpolation.
- Added partial route drawing and a traveler marker using existing terrain-aligned samples.
- Added play/pause, seeking, restart, replay, preview speeds and full-route inspection.
- Cached landmark occlusion until the view changes rather than raycasting terrain every playback frame.
- Added six timeline tests, including surface agreement at all 900 planned frame times.
- Verified playback and existing controls in Chrome; build, 14 tests and dataset checks passed.
- At this initial checkpoint, cinematic camera motion, photos, video encoding and phone playback were unimplemented; see the newer camera increment above.

## Saved learning checkpoint

- Recorded the user's correct understanding of display-only vertical exaggeration.
- Paused development at the user's request; Step 03 awaits their return and authorization.
- Preserved the remaining real-world alignment review as an outstanding item.

## 0.1.0 — Step 02 prototype

- Added React, TypeScript, Vite and Three.js local terrain viewer.
- Prepared USGS 3DEP, NAIP and OSM public sample assets.
- Reconstructed connected Mist Trail / Half Dome geometry and GPX.
- Added triangle-exact route draping, inspection controls and profile.
- Added mathematical tests, source-data validation and project documentation.
- Verified browser controls, local-only network requests, desktop rendering and narrow-screen overflow. User acceptance remains outstanding.
