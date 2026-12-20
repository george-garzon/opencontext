# OpenContext website

An original, responsive product site inspired by OpenUsage's compact native-app presentation. Built with Next.js App Router, React, TypeScript, Tailwind CSS, and Lucide icons. No remote fonts, analytics, account system, or backend connection.

## Run

```sh
cd website
npm ci
npm run dev
```

Open http://127.0.0.1:3000. The product preview is fictional sample data in React state, reset on reload. It supports project switching, memory search, review/approval, editing/removal, pause/resume, and privacy controls. It cannot read the Mac app, files, Keychain, or local database.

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
