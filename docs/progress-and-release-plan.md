# Progress recap and release readiness

## Current phase report

- **Phase:** Milestone 1, Step 03 — first cinematic hike example. Implementation complete; physical-phone playback and user acceptance pending.
- **Completed:** real public Half Dome elevation/imagery; reconstructed OSM route and exact terrain draping; inspection and elevation profile; 30-second distance-based animation; angled tracking/summit detail; saved camera angles; uninterrupted orbit/pan/zoom; local photo placement and snapping; three credited CC0 sample photos; title/statistics/photo/credits composition; local H.264 MP4 rendering, progress, cancel/retry, preview and download.
- **Actual artifact:** `exports/half-dome-outdoor-passport.mp4`, approximately 25 MiB. Generated outputs stay out of Git; the source and three approved public sample images are committed.
- **Verified output:** 30 s, 1080 × 1920, AVC/H.264, 900 frames, average 30 fps, no audio. `exports/half-dome-validation.json` records the encoded-file checks.
- **Current checks:** 29 unit tests, data validation, production build, existing Chrome camera/photo regressions, actual encoded-film decoding/seeking/playback and active-encoding cancellation/retry pass. Decoded frames from opening, each photo, ascent and credits were visually inspected.
- **Created this increment:** ExampleFilm, film composition/export modules, demo photo data helper, film tests, photo preparation/film-check scripts, three CC0 photographs/source catalog, and the film checkpoint document.
- **Modified:** App, TerrainScene, PhotoStudio, styles, package/lockfile and project documentation.
- **Technologies:** existing TypeScript/React/Three.js/Vite/Vitest/Playwright; browser Canvas/WebCodecs; newly added Mediabunny 1.66.8 (MPL-2.0).
- **Concepts:** rendering versus encoding versus MP4 muxing; absolute frame timestamps; encoder backpressure; explicit canvas composition; photo provenance versus editorial landmark association.
- **Architecture decision:** isolated export scene and lazy-loaded encoder keep video rendering independent of live playback and temporary camera input. The curated example uses default cameras and bundled photos; custom-session timeline export remains later work.
- **Known limitations:** geographic alignment still needs real-world review; no recording timestamps/duration; photos are illustrative; personal imports clear on refresh; physical-phone playback and Safari encoding are untested; existing main-bundle size advisory remains.
- **Known failing checks:** none at this checkpoint.
- **Costs:** no hosting, paid service, uploaded personal media or recurring charge. The media dependency and sample photo sources are documented separately.
- **Next step:** review the example on a phone and confirm the Step 03 checkpoint, then start Step 04 dashboard/interface design. No dashboard or public deployment is implemented.

## Roadmap at a glance

| Steps | Work | Current status |
| --- | --- | --- |
| 01 | Choose adventure | Done; Half Dome demonstration |
| 02 | Terrain/route accuracy | Prototype/numerical checks done; real-world review open |
| 03 | First 30-second cinematic film | Example implemented, rendered and validated; phone/user acceptance open |
| 04–06 | Dashboard/passport, personal library, collections | Planned; dashboard is the requested next phase |
| 07–09 | Connected trips, editor, expanded export/sharing | Planned |
| 10 | Small private web beta | Planned; hosting not configured |
| 11 | Mobile activity tracker prototype | Planned |
| 12 | Feedback and future scope | Planned |

See [film checkpoint](step-03-film.md) for reproduction/validation and [deployment plan](deployment.md) for the separate web-first release sequence. Source control and a finished local example do not publish the application online.
