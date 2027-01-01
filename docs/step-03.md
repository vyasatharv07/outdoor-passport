# Step 03 — First 30-second cinematic film

## Current increment: route playback and following camera

Status: implemented and tested. The user authorized Step 03 and confirmed that equally long sections should take equal time even when their point counts differ. They also correctly distinguished rendering time from the resulting video's playback duration.

The first increment creates a timing study, not a finished film. It shows the outward ascent with an automatic approach, follow shot, and summit close-up. Manual camera interaction keeps playback running. No personal information, recorded timestamps, photographs, audio or video export were added.

## Concepts and implementation

`src/timeline/routeTimeline.ts` evaluates scene state from absolute film time. Seconds 0–5 hold at the start, 5–25 advance from zero to the outward route's full distance, and 25–30 hold at the finish. Progress is clamped to [0,1]. Binary search finds the neighboring cumulative-distance samples; linear interpolation determines the marker's position and height. Since the source segments are split at mesh boundaries, interpolation remains on the same terrain triangles.

This evaluator is pure: seeking backward or evaluating frames in a different order gives the same result. Validation occurs once; lookup takes O(log n). Equal distances receive equal time regardless of the number of source points. Preview speed is not hiking speed.

`usePlayback.ts` uses animation-frame timestamps rather than frame counts. It freezes the preview when paused, scrubbed, hidden or interrupted by a dialog. Nothing autoplays. The future exporter will call the same evaluator at n / fps instead of relying on real-time frame capture. [Animation-frame timing reference](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame).

The renderer keeps the full line buffer and adjusts its visible segment count. A separate two-point line draws the unfinished segment to the interpolated traveler position. This avoids allocating the entire route geometry every frame. Geometry settings retain the selected film time. Map inspection is restored through Full route.

## Verification

- 22 unit tests passed, including uneven spacing, clamping, invalid input, backward seeking, and all 900 planned frame times matching terrain.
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

`cameraTimeline.ts` evaluates the camera from the same absolute film clock. A smoothstep easing curve controls the opening approach and summit zoom. A small averaging window smooths only the camera target; the traveler keeps the exact distance-based route position. The default follow view looks from the west at 40° above the horizon to show terrain relief. Camera clearance can raise it slightly near the summit. Camera height is constrained above the DEM. Dragging, panning, and zooming preserve the running clock and switch to manual tracking. Resume camera path restores authored views. Choosing a preset view still pauses the clock.

Previously, moving the camera performed four full-mesh raycasts for label visibility, each against approximately 1.18 million triangles. Label visibility now checks elevation at the triangle boundaries crossed by each sightline. This preserves the full-resolution terrain and removes the repeated full-mesh scans. A terrain inspection click still performs one mesh raycast. No device frame-rate claim is made.

Camera tests cover zoom-in, backward seeking, a continuous camera path, terrain clearance, and marker framing at desktop and narrow aspect ratios for all 901 frame times at 1× and 2× vertical scale. Additional sightline checks sample the follow shot every 0.1 film seconds at both scales. Chrome checks cover camera movement, zoom distance, uninterrupted orbit/pan/zoom, and existing controls. Photographs and export remain pending; learning questions are deferred while the user reviews these fixes.

## Saved angles and summit detail

A camera keyframe stores film time, viewing direction (yaw and pitch), and distance from the tracking target. `cameraAngles.ts` smoothly interpolates the pitch and distance, choosing the shorter rotation between yaw angles. This avoids a long spin across the ±180° boundary. Before the first custom view, the default start view supplies an anchor; after the last, its orientation holds. Re-saving a time replaces its keyframe.

Use **Save angle here** after scrubbing and orbiting. Panning is not saved: the camera continues to aim at the traveler. The saved list supports visiting and deleting views. Preferences persist in local browser storage under a demo-specific versioned key, with validation on load and a session-only notice if storage fails. Nothing is uploaded.

Seconds 22–25 now reduce the camera distance toward a 900 m close-up around the final route section and hold through 30 seconds. The chosen direction is preserved, subject to camera-to-ground clearance. This applies to the known terminal Half Dome summit; generalized multi-summit detection remains future work. Default sightline tests remain valid; arbitrary user-selected low angles can still have intervening terrain in view.

Additional tests cover angle arrival, shortest rotation, replacement, invalid preferences, saved-view integration, and deterministic seeking. Chrome checks confirm save/replace, reload persistence, removal, and automatic summit zoom. Learning questions remain deferred during user review; Step 04 is not started.

The default side view replaces the earlier steep overhead angle. Tests bound its pitch below 50° throughout the follow and summit shots at true vertical scale, while checking terrain sightlines at both 1× and 2× exaggeration. User-saved camera angles remain honored.

## Uninterrupted camera interaction

The animation clock and camera mode are independent. OrbitControls changes the user camera offset; subsequent route frames translate both camera and look-at target by the tracking target's displacement. This preserves the angle, zoom, and pan offset without restoring an authored pose every frame. Only entering/leaving manual mode updates React state; input movement does not rebuild terrain or route geometry. Resume camera path, saving/deleting an angle, or Full route restores automatic mode. Manual exploration can pan away from the traveler or behind terrain; automatic clearance and summit choreography resume with the authored path.

Chrome verifies the clock advances during orbit, right-drag pan, and wheel zoom; the manual offset stays stable afterward while the camera continues moving; restoring the path does not pause; explicit Pause still works. One local headless Chrome sample collected 60 frame intervals: median 16.7 ms, 95th percentile 16.8 ms, maximum 16.8 ms. This measures animation-frame cadence during a short local interaction, not guaranteed performance on phones or a GPU benchmark. The browser regression check rejects stalls of one second or longer.

## Current photo increment — manual placement and trail snapping

The user chose manual dragging with the final pin moved onto the trail. PhotoStudio supplies a dedicated north-up placement map so the 3D cinematic view stays oblique. This is an editing surface, not a change to the film camera. New photos have no location until the user confirms a proposal.

`photoSnapOptions` projects the raw drop onto every nonzero route segment, clamps the projection parameter to its endpoints, and picks the smallest planar UTM distance. The same interpolation determines route distance and elevation. It keeps the original drop separately. It offers up to three nearby candidates within 30.48 m of the best snap, separated by more than 100 m of along-route distance. This heuristic does not resolve every switchback; the distance slider provides explicit control. Snaps more than 30.48 m / 100 ft show a warning. All proposals require confirmation, including near-trail drops.

The playback time is `5 + 20 × snappedDistance / totalDistance`. Confirmed photos appear within one second either side of their assigned time and fade over the first/last 0.2 seconds. The nearest photo moment wins overlaps, with import order breaking equal-distance ties. This is deterministic under seeking; no recording timestamps are inferred.

JPEG, PNG and WebP imports are decoded locally and limited to 20 MB and 50 megapixels per source image. Preview copies are bounded to 1600 pixels on the long edge and displayed via object URLs, which are revoked on deletion or unmount. The originals are untouched. HEIC requires conversion before import. No EXIF reading or automatic location assignment is implemented. All photo previews and placement state clear on refresh; persistent personal libraries remain Step 05 work.

Phase report: Step 03 remains in progress. Created PhotoStudio, photos.css, geography/snapPhoto, photos/localPhoto, photo unit tests and tools/photo-check.mjs. Modified App, existing browser check scrolling and project documentation. Existing React, TypeScript, SVG and browser image APIs are used; no dependencies or paid services added. Unit tests (26 total), data validation and build pass. Chrome photo checks cover bad formats/corrupt files, three preview imports, real pointer dragging, confirmation, distant-drop warnings, cancellation, keyboard input, route-distance adjustment, timed preview, undo/deletion, refresh clearing, mobile layout and no external requests. Test inputs are bundled aerial imagery, not presented as actual hike photographs. Remaining work includes representative photo selection, final film layout/statistics/credits, encoding and real-phone acceptance. The known bundle advisory and geographic alignment limitations remain.

## Completed example implementation

The later [film checkpoint](step-03-film.md) supersedes earlier statements that composition and encoding are unimplemented. Three CC0 photographs are bundled and credited; a 30-second vertical H.264 MP4 has been generated and validated at 1080 × 1920 / 30 fps / 900 frames. Physical-phone playback and user acceptance are still pending. The original reconstructed-data limitations remain.
