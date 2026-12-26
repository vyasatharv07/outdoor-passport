# Step 02 — Terrain and route accuracy

Status: implemented; build, eight unit tests, full data checks and automated Chrome checks passed. Desktop render visually inspected. The user confirmed that vertical exaggeration changes appearance rather than measured elevation and requested saving this checkpoint. Real-world alignment review remains outstanding; surveyed accuracy has not been established.

## Pause and resume

The earlier pause ended when the user explicitly requested Step 03. The vertical-scale understanding check was answered correctly. Step 02 remains a saved checkpoint with the documented real-world alignment limitations carried into Step 03.

We build a static landscape first because animation can hide alignment mistakes. Elevation supplies shape, aerial imagery supplies appearance, and route coordinates locate the path. All layers share UTM zone 11N coordinates. Terrain heights use the USGS NAVD88 source reference.

Learn: geographic versus projected coordinates, local origins, raster sampling, triangle meshes, UV coordinates, barycentric interpolation, graph paths, depth-buffer flicker and provenance.

Questions for the user:

1. Why should changing vertical scale to 2× leave the reported elevation unchanged?
2. Why can a route at zero display lift flicker against terrain?
3. Why does matching the terrain mesh not prove a mapped trail is geographically exact?

Known limitations: approximately 13 m grid; downsampled aerial imagery; DEM heights cannot model overhangs or bridges. Half Dome and Vernal Fall OSM height tags differ from sampled DEM values. OSM height reference is unspecified, so the difference is a review signal, not a correction.

Estimated recurring infrastructure cost: $0 on existing hardware. No Step 03 implementation is authorized by completing this prototype.
