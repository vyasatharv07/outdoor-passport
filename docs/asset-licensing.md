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

No personal tracks, personal photographs, commercial tile imagery, or external fonts are bundled. Package licenses are included in their distributions and the lockfile records exact versions.

## Example photographs

All three file-description pages identify the selected images as CC0 1.0. The two Unsplash-origin files were published under CC0 before the June 2017 license change; this is not a claim that current Unsplash uploads use CC0.

| Film landmark | Photographer | Source |
| --- | --- | --- |
| Vernal Fall | Tommy Lisbin | [Vernal falls (Unsplash).jpg](https://commons.wikimedia.org/wiki/File:Vernal_falls_(Unsplash).jpg) |
| Nevada Fall | Matt Thornhill | [Nevada Fall, United States (Unsplash).jpg](https://commons.wikimedia.org/wiki/File:Nevada_Fall,_United_States_(Unsplash).jpg) |
| Half Dome | Christoffer G. Thomsen | [Half-dome.jpg](https://commons.wikimedia.org/wiki/File:Half-dome.jpg) |

[CC0 1.0 dedication](https://creativecommons.org/publicdomain/zero/1.0/). Source metadata and exact download URLs are in `public/demo/half-dome/photos/sources.json`. Bundled files are Wikimedia's 1280px JPEG derivatives, scaled to fit (not cropped) in the exported film. The UI thumbnails may crop for layout. Attribution appears in the app, each film photo moment and closing credits. Associations with trail landmarks are illustrative, not verified capture positions or the developer's photos.

`npm run photos:prepare` re-downloads these explicitly selected assets using HTTPS. Normal preview/export uses local copies only. There are no music or audio assets.

## Video encoder dependency

Mediabunny 1.66.8 is used unmodified under MPL-2.0; see its distributed LICENSE and [upstream source](https://github.com/Vanilagy/mediabunny). Its license is separate from this application's source and the photos. Preserve dependency notices/source availability when distributing builds. No public application-code license has been chosen.
