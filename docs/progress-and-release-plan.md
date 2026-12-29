# Progress recap and release readiness

## Phase report

- **Phase:** Milestone 1, Step 03 — first cinematic hike preview. In progress, not accepted as a finished film.
- **Completed:** Half Dome sample choice; real public elevation and imagery; reconstructed OSM route; terrain draping, elevation profile and attribution; interactive terrain controls; 30-second distance-based route reveal; moving traveler; angled camera approach/follow and summit close-up; locally saved camera angles; continuous playback during manual orbit/pan/zoom; private Git history and documentation.
- **Current fix:** route time continues while the user moves the camera. Manual camera and target translate together with route progress. Resume camera path restores keyframes without pausing.
- **Remaining in this milestone:** ground-truth/visual alignment review, three licensed demonstration photos and honest placement, title/statistics/credits composition, actual vertical video encoding/download, phone playback and user acceptance. No invented activity duration or GPS timestamps.
- **Created this increment:** this report. No new application modules or dependencies.
- **Modified:** App, TerrainViewer, PlaybackControls, TerrainScene, browser checks, README, ROADMAP, CHANGELOG, Step 03 notes, deployment documentation and testing notes.
- **Technologies:** existing React, TypeScript, Three.js, Vite, Vitest and Playwright.
- **Concepts:** separate state for playback and camera control; tracking by vector displacement; authored camera path versus temporary user input; animation-frame timing; deployment versus source control.
- **Checks:** 22 unit tests, dataset validation and production build passed. Chrome passed uninterrupted orbit/pan/zoom, continued route time, stable manual offset, restoring cinematic tracking, explicit pause, saved angles and reload persistence, summit zoom, mobile-width overflow and no external requests.
- **Performance observation:** short headless Chrome interaction sample: 60 intervals, median 16.7 ms, p95/max 16.8 ms. This is local animation-frame cadence, not a general FPS guarantee or physical-phone test.
- **Limitations:** real-world alignment remains unverified; sample is map reconstruction, not a recorded hike; arbitrary manual views can hide the traveler or enter terrain; Resume camera path returns directly to the authored pose; encoded output and native phones are untested; existing bundle-size advisory remains.
- **Known failing checks:** none at this checkpoint.
- **Architecture decision:** keep the clock independent of OrbitControls and update the existing scene objects; mode changes, not pointer movement, trigger additional React state. Preserve the optimized terrain visibility checks.
- **Costs:** no new dependencies, services or recurring cost. Release-provider and app-store costs require evaluation later.
- **Next recommended work:** finish Step 03's photo composition and prove vertical video export before proceeding to passport features. Review concepts and obtain the user's confirmation before the next numbered step.

## Roadmap at a glance

| Steps | Work | Current status |
| --- | --- | --- |
| 01 | Choose adventure | Done; Half Dome demonstration |
| 02 | Terrain/route accuracy | Prototype and numerical checks done; real-world review open |
| 03 | First 30-second cinematic film | Interactive preview done; photos/composition/export/phone acceptance open |
| 04–06 | Passport UI, personal library, collections | Planned |
| 07–09 | Connected trips, editor, export/sharing | Planned |
| 10 | Small private web beta | Planned; deployment not configured |
| 11 | Mobile activity tracker prototype | Planned |
| 12 | Feedback and future scope | Planned |

The app already has a browser-based foundation. Packaging and hosting are distinct from finishing its product features. See [deployment plan](deployment.md) for the concrete web-first release sequence and official technical references. This planning review does not advance the implementation milestone.
