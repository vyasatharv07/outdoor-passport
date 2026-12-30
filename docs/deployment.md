# Local development and release plan

Status: planning only. The current app runs locally; the private GitHub repository tracks source and is not a deployed service. No hosting, PWA install support, native package, or store distribution is configured.

## Current build

Use `npm ci` and `npm run dev` for local development. Use `npm run build` followed by `npm run preview` to inspect the production build locally. Both servers bind to 127.0.0.1. Production assets are in `dist/`. Vite's preview server is not a production hosting service. [Official Vite deployment guide](https://vite.dev/guide/static-deploy).

## Release sequence within the printed roadmap

1. **Finish Step 03:** three licensed demo photographs, source-qualified statistics, film composition, a downloadable vertical 1080 × 1920 / 30 fps / 30-second video, and real-phone playback. Resolve remaining visual terrain/route alignment questions from Step 02. Obtain user acceptance before advancing.
2. **Steps 04–06:** design the passport, build GPX/manual-route import and extend the session photo importer into a persistent local adventure library, deletion/backup, globe/cards/stamps and collection experience. Keep originals separate from derived files.
3. **Steps 07–09:** connect hiking/driving/flying segments, build the trip timeline editor, and make export/sharing reliable across vertical and landscape outputs with location privacy controls.
4. **Step 10, private web beta:** prepare and approve a concrete release, host the production build over HTTPS with access control, and test with a small invited group. Verify touch, loading, crashes, memory use, file import, export, and saved-data survival on actual phones. A private repository or unlisted URL alone does not restrict access to a deployed website.
5. **Optional installable web experience during beta:** add a web app manifest, icons and standalone display, then an explicit cache/update strategy for offline use. Verify installation and storage behavior on target devices. Installation is browser-dependent; a PWA can appear on the home screen without an app-store package. [Official PWA installation guide](https://web.dev/learn/pwa/installation).
6. **Step 11, native tracker prototype:** evaluate native iOS/Android development against reusing the current UI with Capacitor. Capacitor can integrate an existing web build, but activity tracking, background location, battery behavior, permissions, native builds and distribution still need separate implementation and testing. Wrapping the viewer alone does not create a reliable tracker. [Official Capacitor setup guide](https://capacitorjs.com/docs/getting-started).
7. **Step 12:** use feedback to decide the public launch scope, authentication/cloud sync needs, native app investment and future features.

## Concrete web release preparation, when Step 10 is authorized

- Choose host, access-control method and target URL; verify current limits/costs then. No provider or paid tier has been selected.
- Run a reproducible `npm ci`, tests, data validation, browser checks and `npm run build`. Review and smoke-test the resulting `dist/` artifact.
- Preserve source/data attribution, choose a source-code license, and ensure only approved demonstration assets are bundled. Personal GPX/photos stay local unless explicitly uploaded by their owner.
- Current runtime asset paths start at `/demo/`; use root hosting or fix and test every asset path before subpath hosting. Changing Vite's base setting alone does not fix literal runtime fetch URLs.
- Serve static assets over HTTPS with correct types/caching, and test deep links, refreshes and update behavior. The local-first viewer does not require a database server to display the bundled demo.
- Establish release tags, build automation and rollback. Confirm deletion/backup and data migration behavior before storing users' personal libraries.
- Present the build, privacy behavior, access policy, costs and deployment target for approval. Deploy only after approval; then run smoke tests at the actual hosted URL.

## Costs and platform decisions

This increment adds no dependencies, services or recurring charges. Hosting, domain, storage, rendering infrastructure and app-store distribution costs are not yet selected or budgeted; verify them when choosing the release path. Keep local rendering and local data as the default until evidence requires hosted processing. Follow the original web-first roadmap; native mobile work remains a later step.
