# Outdoor Passport

Follow the user's numbered roadmap sequentially. Current scope: Milestone 1,
Step 04 interface design, authorized by the user after the Step 03 implementation checkpoint. Work in small teaching increments. Implemented increments include distance-based playback and a following camera.
Local photo import, manual pin snapping and timed photo previews are implemented.
The Step 03 example now includes three credited CC0 photos, final composition and
local 1080x1920 / 30 fps / 30-second H.264 MP4 export. Desktop validation passes;
physical-phone playback and user acceptance remain pending. The requested next
phase is Step 04 dashboard/interface design after this checkpoint.
Begin Step 04 with interface concepts and understanding checks; do not advance to Step 05 without user confirmation.

- Teach concepts and explain meaningful changes; ask understanding questions.
- Keep personal files local and out of Git and public assets.
- The bundled Half Dome route is reconstructed map geometry, not a GPS recording.
- Preserve source provenance, licensing, coordinate references and uncertainty.
- Never invent recorded timestamps, measured activity statistics or photo positions.
- Default displayed measurements to imperial; offer a persistent metric preference. Keep geographic calculations in meters and snapshot units when exporting.
- Keep route/geographic calculations separate from React and Three.js.
- Run `npm test`, `npm run data:check`, and `npm run build` after relevant changes.
- No public deployment, repository publication, paid services or media uploads
  without explicit user approval.
- Do not advance the roadmap just because code has been implemented.
