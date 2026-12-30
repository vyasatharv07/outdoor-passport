# Changelog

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
