# Architecture

Public raster acquisition exports both DEM and imagery into identical EPSG:32611 bounds. Preparation reads the elevation GeoTIFF, validates its CRS and coverage, and serializes little-endian float32 heights. Pixel centers, rather than pixel edges, determine mesh vertex positions and image UVs.

OSM nodes and ways form a connected graph. Dijkstra paths through explicit via-points choose the Mist Trail approach. No fabricated connectors are accepted. WGS84 route positions are projected to UTM meters and split at every crossed triangle boundary. Barycentric interpolation uses the same diagonal as the mesh, so connecting route vertices stays on the surface.

React owns interface state. TerrainScene owns and disposes GPU resources. Geometry calculations are independent of React and Three.js. Height exaggeration is a display transform; source elevations and distance statistics do not change. A local origin reduces floating-point magnitudes.

The browser loads only bundled local assets. There is no backend or persistent personal library. Step 03 now adds a pure timeline evaluator and a preview clock. The renderer exposes setFilmTime to draw a route prefix and interpolated marker. Existing geometry, source data and inspection mode are preserved. Camera choreography, photograph composition and export are still pending.
