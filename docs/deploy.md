# Deploying to Cloudflare Workers

The site runs as one Cloudflare Worker. `npm run build` writes the browser files to `dist/client` and the Worker to `dist/server`, together with `dist/server/wrangler.json`. The Worker serves the HTML shell (with English link-preview tags filled in for the request's address) and `/api/*`. Cloudflare serves everything else from static assets.

The free Workers plan is enough. The Worker is about 1.7 MB (about 240 KB gzipped) and no single asset is over 25 MiB.

## One-time setup

1. Create a Cloudflare account and note its **Account ID** (dashboard home, or any zone's Overview page).
2. Create an API token: **Manage account > Account API tokens > Create Token**, use the **Edit Cloudflare Workers** template, and limit it to your account (and to your zone if you use a custom domain).
3. In GitHub, open **Settings > Secrets and variables > Actions** and add two repository secrets:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
4. Optional repository **variables** on the same page:
   - `WORKER_NAME`: the Worker's name and `*.workers.dev` subdomain. Default `nyc-subway-simulator`.
   - `CUSTOM_DOMAIN`: a hostname in a zone on your Cloudflare account, such as `subway.example.com`. Separate several with commas. Cloudflare creates the DNS record and certificate.

Never commit the token. `.dev.vars*`, `.env*` and `.wrangler/` are already ignored.

## Deploying

- **Automatic:** every push to `main` runs `.github/workflows/deploy.yml`: install, build, `wrangler deploy`, then a quick check that the page and `/data/rail.json` load. Without the two secrets the workflow builds and stops with a warning.
- **Manual from GitHub:** Actions > Deploy to Cloudflare Workers > Run workflow.
- **From your computer:**

  ```sh
  npm ci
  npx wrangler login
  npm run deploy
  ```

  Set `WORKER_NAME` or `CUSTOM_DOMAIN` in the environment before `npm run deploy` to override the defaults.

The site is live at `https://<WORKER_NAME>.<your-subdomain>.workers.dev` and on any custom domain.

## Checking a build locally

```sh
npm run build
npm start          # http://127.0.0.1:5287, runs the same Worker code
npx wrangler deploy --dry-run --config dist/server/wrangler.json
```

## Link previews and indexing

Titles and descriptions for link previews come from the `en` entry in `src/page-meta.ts`. `tests/deploy.test.mjs` fails if any of them names the transit agency. The site sends `noindex` (header, meta tag and `robots.txt`), so search engines skip it while link previews still work. Remove those three if you want it indexed.

## Continuous integration

`.github/workflows/ci.yml` builds and runs `npm test` on every pull request and on `main`.
