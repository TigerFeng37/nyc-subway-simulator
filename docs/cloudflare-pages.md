# Cloudflare Pages deployment

Use Node.js 24 and npm at the repository root. No API keys or database bindings are needed to run the simulator.

```sh
npm ci
npm run build:pages
npx wrangler@4 pages dev dist/pages --compatibility-date 2026-05-01 --port 8788
```

Open [the local Pages preview](http://127.0.0.1:8788/?line=7&station=718). In another terminal, check the HTTP responses and the game in Chromium.

```sh
npm run test:pages
PORT=8788 npm run test:browser
```

The browser test accepts a local Chrome executable through `CHROME`. If needed, install Chromium with `npx playwright install chromium`.

## Choose a deployment method

**Dashboard upload** works from the prebuilt Pages ZIP. In Workers & Pages, create a Pages project with Direct Upload or open an existing Direct Upload project. Upload the ZIP with `index.html`, `_worker.js`, `_routes.json` and `_headers` at the archive root. To regenerate the ZIP on macOS or Linux, run the following from the repository root after building.

```sh
(cd dist/pages && zip -q -X -r ../nyc-subway-pages.zip . -x '*/.DS_Store' '.DS_Store')
```

**Git integration** supports automatic builds. Pick this when creating the project if automated deployments are planned. Cloudflare requires a new project to switch from Direct Upload to Git integration. A Git build only sees files committed to the selected branch, including the NYC source modules, station data, train models, textures, audio and Pages scripts.

| Pages setting | Value |
| --- | --- |
| Framework preset | None |
| Root directory | Repository root |
| Build command | `npm run build:pages` |
| Build output directory | `dist/pages` |
| Environment variable | `NODE_VERSION=24` |

**Wrangler** accepts the directory for both project types. For a preview on an existing project, use its actual project name and a branch distinct from the production branch.

```sh
npx wrangler@4 pages deploy dist/pages --project-name nyc-subway-simulator --branch release-preview
```

## Verify the deployment

- Check `/api/health` for a JSON response with status `ok`. Check that shared trip links use the NYC Subway Simulator title and the `en_US` preview locale.
- Open `/?line=7&station=718`, choose Ride, and check the cab, passenger and exterior views. A missing model or map file should return HTTP 404.
- Keep `/assets/` for content-hashed Vite files. Stable filenames under `/models/`, `/audio/`, `/art/`, `/data/` and `/materials/` use Pages revalidation. The Worker handles the landing page and health endpoint and rejects requests for the internal Pages files.
- This build preserves the project's search-engine indexing restrictions. Anyone with the public URL can still open it.

Cloudflare documents [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/), [file limits](https://developers.cloudflare.com/pages/platform/limits/) and [Pages routing](https://developers.cloudflare.com/pages/functions/routing/).
