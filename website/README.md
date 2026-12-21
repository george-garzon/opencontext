# OpenContext website

A responsive product website for OpenContext, with a native-style memory preview. Built with Next.js App Router, React, TypeScript, Tailwind CSS, and Lucide icons. No remote fonts, analytics, account system, or backend connection.

## Run

```sh
cd website
npm ci
npm run dev
```

Open http://127.0.0.1:3000. The product preview is fictional sample data in React state, reset on reload. It supports project switching, memory search, review/approval, editing/removal, pause/resume, and privacy controls. It cannot read the Mac app, files, Keychain, or local database.

## Launch a production build

```sh
npm start
```

This builds the static site and launches it at http://127.0.0.1:3000. From the repository root, use `npm --prefix website start`. Set `PORT` to use a different port, for example `PORT=4173 npm start`.

Development and production both use Webpack, including on Macs running Node through Rosetta. Install dependencies with the same Node architecture used to launch the site. If you switch between Intel/Rosetta and native Apple Silicon Node installations and see a missing `lightningcss` or Tailwind native module, stop the dev server and run `npm ci` with the Node installation you intend to use.

## Deploy with Coolify

Create a Git-based application for this repository and select the **Docker Compose** build pack. Set **Base Directory** to `/` and **Docker Compose Location** to `/docker-compose.coolify.yml`.

Assign your public domain to the `website` service, targeting container port `80` (for example, `https://opencontext.example.com:80`), then deploy. Coolify handles HTTPS and proxy routing; the Compose file exposes port 80 internally without publishing a host port. See the [Coolify Docker Compose guide](https://coolify.io/docs/applications/builds/docker-compose).

The multi-stage Docker build installs locked dependencies, exports the Next.js site, and serves only the generated files with Nginx. It includes an HTTP health check and the site's custom 404 page. No environment variables, database, or persistent volumes are required.

To validate and build from the repository root:

```sh
docker compose -f docker-compose.coolify.yml config --quiet
docker compose -f docker-compose.coolify.yml build
```

## Build and preview

```sh
npm run build
npm run typecheck
npm run preview
```

`out/` contains a self-contained static export. Serve it with any static host that supports directory index files and a `404.html` error page. `npm run preview` uses a small loopback-only static server; set `PORT` to change its default port 3000. There are no server routes or environment secrets to deploy. Next.js build/dev telemetry is disabled in package scripts.

The Mac CTA opens source build instructions. There is no fake DMG, published release, or Homebrew installation. Replace it with a real signed-release download only after distribution is ready. Repository links use the actual Git remote URL. The `/docs/` route documents current setup, privacy boundaries, and development status. The native panel image is an actual SwiftUI rendering of labeled fixtures, separate from the interactive browser mockup.

## Verify

```sh
npx playwright install chromium
npm test
```

Playwright serves the production export at port 3100. Tests cover demo interactions, dialog/keyboard behavior, static documentation navigation, responsive layouts at 375/768/1440 pixels, runtime errors, and automated WCAG AA checks on home/docs. Screenshots are saved in ignored `test-results/`. `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` can select an existing Chromium executable in a restricted environment.

Automated accessibility checks are not a full manual accessibility audit. Native app interoperability and release status are documented separately in the repository's `docs/` directory.

## Visual direction

The website uses the OpenRunde font family, neutral OKLCH color roles, and type scale: 36/40 hero, 30/36 section/CTA headings, 18/28 introductory copy, 16/24 body text, and 14/17.5 controls/footer links. OpenRunde is self-hosted in `app/fonts/open-runde/` from the [official upstream](https://github.com/lauridskern/open-runde) with its SIL Open Font License. No font substitution or external font request is used. The menu-bar header layout is retained, with a light neutral palette by default. The closing CTA uses original sample-memory cards and compact actions; the footer uses a grouped resource directory. Design tokens and typography are documented in [the design system](../docs/design-system.md).

The header's sample readings follow the interactive preview, including project changes and memory approval. Its appearance control switches the header/hero palette. All readings are explicitly marked as demo data.

## Artwork

Four supplied transparent PNGs are stored locally in `public/images/` for the hero, shared-memory feature, privacy section, and closing CTA. The files are unchanged from the originals. Explicit image dimensions prevent layout shifts; the hero has high fetch priority and the supporting images load lazily. The interactive sample-memory panel appears in its own section below the hero. Decorative CTA artwork is hidden on small screens.
