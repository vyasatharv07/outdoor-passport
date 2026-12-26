# Asset licensing and provenance

## Elevation and aerial imagery

- Elevation: [USGS 3DEP service](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer).
- Imagery: [USDA NAIP via USGS](https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer).
- Selected data are U.S. public-domain geographic products. Credit USGS, USDA and The National Map.
- Source catalog, request URLs, acquisition metadata and retrieval timestamp are included in `public/demo/half-dome/source-catalog.json`.
- Catalog entries list intersecting source products, not proof that every listed product contributed to the dynamic mosaic.

## OpenStreetMap

Route geometry, landmark positions, source ways and the derived geographic dataset are attributed to **© OpenStreetMap contributors** and offered under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See [OSM copyright](https://www.openstreetmap.org/copyright). Source nodes and ways are provided in `osm-source.json`; derived positions are in `manifest.json`, and the route is also provided as GPX.

These data terms are separate from application code. Preserve attribution and comply with ODbL obligations when publicly distributing derived databases. The application code has no public license chosen yet.

No personal tracks, photographs, commercial tile imagery, or external fonts are bundled. Package licenses are included in their distributions and the lockfile records exact versions.
