# Architecture

Public raster acquisition exports both DEM and imagery into identical EPSG:32611 bounds. Preparation reads the elevation GeoTIFF, validates its CRS and coverage, and serializes little-endian float32 heights. Pixel centers, rather than pixel edges, determine mesh vertex positions and image UVs.

OSM nodes and ways form a connected graph. Dijkstra paths through explicit via-points choose the Mist Trail approach. No fabricated connectors are accepted. WGS84 route positions are projected to UTM meters and split at every crossed triangle boundary. Barycentric interpolation uses the same diagonal as the mesh, so connecting route vertices stays on the surface.

React owns interface state. TerrainScene owns and disposes GPU resources. Geometry calculations are independent of React and Three.js. Height exaggeration is a display transform; source elevations and distance statistics do not change. A local origin reduces floating-point magnitudes.

The browser loads only bundled local assets. There is no backend or persistent personal library. Step 03 now adds a pure timeline evaluator and a preview clock. The renderer exposes setFilmTime to draw a route prefix and interpolated marker. Existing geometry, source data and inspection mode are preserved. Camera choreography, photograph composition and curated example export are implemented below.

## Photo placement increment

`PhotoStudio` owns session-only preview URLs and placement state. `localPhoto.ts` validates/decode-resizes local files without uploads or changing originals. `snapPhoto.ts` is independent of React/Three.js: segment projection yields original drop, snapped coordinate, terrain-interpolated height, along-route distance and snap offset. Draft placements remain separate from confirmed ones; only confirmed state participates in `activePhotoIndex`. The photo moment is portaled into the terrain section as a DOM overlay. Video compositing/encoding is still future work.

## Curated example export

`ExampleFilm` owns progress, cancellation and result URL lifetime. `exportFilm` is dynamically imported; it creates an isolated TerrainScene and sends exactly 900 synchronously composed frames to Mediabunny/WebCodecs. `composeFilm` draws the full film layout, including source-qualified statistics and credits, into one canvas. `demoPhotos` derives illustrative landmark timing from the same route distance model and uses bundled source records. This is a curated example exporter, not yet an arbitrary timeline/project exporter.

## Measurement presentation

`preferences/units.ts` converts meters to miles/feet or kilometers/meters only at the presentation boundary. The React units provider defaults to imperial and saves the choice in localStorage, with a session-only fallback when storage is unavailable. Terrain, snapping, camera and timeline calculations remain in meters. Film composition receives a unit-system snapshot so a preference change during encoding cannot mix units within a video.

## Trail-anchored photo cards

`TerrainScene.projectTrailPoint` maps the photo’s snapped terrain location through the active camera into screen pixels. `PhotoMoment` updates its card and SVG connector when that scene renders, without a separate animation loop or React state update per projection. `momentLayout` and `momentReveal` supply bounds and deterministic film-time easing to both preview and canvas export. Off-screen anchors hide their cards. Personal photo placement remains unchanged; demo associations remain explicitly illustrative.
