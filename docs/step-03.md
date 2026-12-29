# Step 03 — First 30-second cinematic film

## Current increment: route playback and following camera

Status: implemented and tested. The user authorized Step 03 and confirmed that equally long sections should take equal time even when their point counts differ. They also correctly distinguished rendering time from the resulting video's playback duration.

The first increment creates a timing study, not a finished film. It shows the outward ascent with an automatic approach, follow shot, and summit pullback. Manual camera interaction pauses playback. No personal information, recorded timestamps, photographs, audio or video export were added.

## Concepts and implementation

`src/timeline/routeTimeline.ts` evaluates scene state from absolute film time. Seconds 0–5 hold at the start, 5–25 advance from zero to the outward route's full distance, and 25–30 hold at the finish. Progress is clamped to [0,1]. Binary search finds the neighboring cumulative-distance samples; linear interpolation determines the marker's position and height. Since the source segments are split at mesh boundaries, interpolation remains on the same terrain triangles.

This evaluator is pure: seeking backward or evaluating frames in a different order gives the same result. Validation occurs once; lookup takes O(log n). Equal distances receive equal time regardless of the number of source points. Preview speed is not hiking speed.

`usePlayback.ts` uses animation-frame timestamps rather than frame counts. It freezes the preview when paused, scrubbed, hidden or interrupted by a dialog. Nothing autoplays. The future exporter will call the same evaluator at n / fps instead of relying on real-time frame capture. [Animation-frame timing reference](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame).

The renderer keeps the full line buffer and adjusts its visible segment count. A separate two-point line draws the unfinished segment to the interpolated traveler position. This avoids allocating the entire route geometry every frame. Geometry settings retain the selected film time. Map inspection is restored through Full route.

## Verification

- 17 unit tests passed, including uneven spacing, clamping, invalid input, backward seeking, and all 900 planned frame times matching terrain.
- Full dataset checks and production build passed.
- Chrome verified seeking to 0%, 50% and 100%, play/pause, ending, replay, full-route restoration, controls, mobile overflow and no external requests.
- Desktop midpoint screenshot visually inspected; no claimed frame-rate benchmark.
- Existing bundle-size advisory remains (approximately 275 KB gzipped app bundle).

## Next learning check

Seek to 15 seconds and observe 50% route progress. Why does the same time produce the same position whether you play forward or seek backward? At 2× preview speed, does the timeline become 15 seconds long, or do you watch its 30 seconds in approximately 15 seconds?

## Remaining work in Step 03

- Review camera appearance and interaction responsiveness with the user.
- Select and attribute three licensed demonstration photographs; do not invent precise capture locations.
- Compose title, photo moments, source-qualified statistics and credits.
- Validate encoding early, then export a 1080 × 1920, 30 fps, 30-second video.
- Test the downloaded video on the user's phone and obtain visual acceptance.

No new dependencies or recurring service costs were added. The DEM/map accuracy limitations from Step 02 remain. Step 04 is not authorized.

## Files in this increment

Created: `src/timeline/routeTimeline.ts`, `src/timeline/usePlayback.ts`, `src/components/PlaybackControls.tsx`, `src/playback.css`, `tests/timeline.test.ts`, and this lesson.

Modified: application/scene integration in `src/App.tsx`, `src/main.tsx`, `src/components/TerrainViewer.tsx`, and `src/rendering/TerrainScene.ts`; browser checks in `tools/browser-check.mjs`; README, roadmap, changelog, agent instructions, architecture, testing and Step 02 notes.

Technologies: existing TypeScript, React, Three.js, Vitest and Playwright. Main design decision: absolute-time evaluation separated from the live preview clock, preserving compatibility with later fixed-frame export. No known failing automated checks; encoded output and real-world alignment are not validated by this increment.

## Camera and interaction fixes

`cameraTimeline.ts` evaluates the camera from the same absolute film clock. A smoothstep easing curve controls the opening approach and final pullback. A small averaging window smooths only the camera target; the traveler keeps the exact distance-based route position. The follow view uses a steeper angle to keep the traveler visible near the waterfalls. Camera height is constrained above the DEM. Dragging, zooming, or choosing a view pauses the clock; pressing Play resumes following.

Previously, moving the camera performed four full-mesh raycasts for label visibility, each against approximately 1.18 million triangles. Label visibility now checks elevation at the triangle boundaries crossed by each sightline. This preserves the full-resolution terrain and removes the repeated full-mesh scans. A terrain inspection click still performs one mesh raycast. No device frame-rate claim is made.

Camera tests cover zoom-in, backward seeking, a continuous camera path, terrain clearance, and marker framing at desktop and narrow aspect ratios for all 901 frame times at 1× and 2× vertical scale. Additional sightline checks sample the follow shot every 0.1 film seconds at both scales. Chrome checks cover camera movement, zoom distance, drag-to-pause, and existing controls. Photographs and export remain pending; learning questions are deferred while the user reviews these fixes.
