# OpenContext

**One memory. Every AI.** A native macOS 15+ menu-bar utility for private, project-scoped knowledge shared through MCP.

This repository contains a working development slice: SwiftUI/AppKit app, separate Swift service, SQLite/FTS5 storage, CLI, and stdio MCP bridge. No account, API key, remote inference, telemetry, or transcript collection is required.

## Run on your Mac

Requires Xcode with the macOS SDK and Swift 6+. No third-party package downloads.

```sh
./scripts/package.sh
open artifacts/OpenContext.app
```

The app appears in the menu bar, without a Dock icon. **Control–Option–Space** toggles the panel. Select a project folder, create a memory, and connect a client from Overview. Settings provides project export, archive, deletion, grant revocation, privacy mode, and service restart. Quit stops the service; dismissing the panel keeps it running.

The generated bundle is ad hoc signed for local development, **not Developer ID signed or notarized**. Keep it at a stable path before copying client configuration. The build supports Intel as a target, but has only been executed on Apple Silicon here. Build a universal bundle with `./scripts/package.sh --universal`.

## Connect coding clients

Click Claude Code or Codex, inspect the configuration preview, and authorize the selected project. Copy the displayed snippet into your client configuration, preserving other entries. OpenContext does not change client files. Back them up first. Undo by removing the server entry and revoking the grant in Settings.

Credentials are generated in macOS Keychain; configuration contains a Keychain account reference, not the credential. macOS may request Keychain access when the CLI first runs, especially with ad hoc development signatures or after rebuilding. Actual installed Claude Code and Codex interoperability has not yet been exercised; the shared MCP transport has been tested with independent client fixtures. Cursor is explicitly marked planned.

The supported tools are `list_projects`, `propose_memory`, `search_memories`, and `get_project_context`. Ask client A to submit a decision, approve it in the panel, then ask client B to retrieve project context. Clients must invoke tools explicitly. MCP does not guarantee automatic memory retrieval.

## Release

Pushing a `v*` tag runs [.github/workflows/release.yml](.github/workflows/release.yml). It tests, builds a universal app, signs it with Developer ID and hardened runtime, notarizes and staples `OpenContext.dmg`, and publishes it to GitHub Releases. A tag with a suffix, such as `v0.2.0-beta.1`, is published as a pre-release. The website links to `releases/latest/download/OpenContext.dmg`.

Repository secrets: `APPLE_CERTIFICATE` (base64 Developer ID Application `.p12`), `APPLE_CERTIFICATE_PASSWORD`, `APPLE_ID`, `APPLE_TEAM_ID`, `APPLE_APP_PASSWORD` (an app-specific password).

```sh
git tag v0.2.0 && git push origin v0.2.0
```

To release locally, run `NOTARY_PROFILE=opencontext ./scripts/release.sh 0.2.0` after `xcrun notarytool store-credentials opencontext`. Add `SKIP_NOTARIZE=1` to check signing only.

## Develop and test

```sh
./scripts/swift.sh build
./scripts/swift.sh test
python3 scripts/smoke.py
```

The wrapper puts build caches inside the workspace and uses SwiftPM's native build system because this machine's default experimental Xcode build system failed incremental compilation. That option is deprecated in this toolchain; revisit when updating Swift. The smoke test creates an isolated temporary database, starts a real Unix-socket service and independent MCP bridge processes, and tests review, restart, authorization, deletion, framing, and file permissions. A restrictive agent sandbox may require permission to bind Unix sockets.

```sh
artifacts/OpenContext.app/Contents/MacOS/opencontext status --json
artifacts/OpenContext.app/Contents/MacOS/opencontext projects list
artifacts/OpenContext.app/Contents/MacOS/opencontext search --project PROJECT_ID --query 'styling conventions'
artifacts/OpenContext.app/Contents/MacOS/opencontext memory propose --project PROJECT_ID --type decision --content 'Use reusable style tokens'
```

CLI output is JSON. Errors go to stderr. General local CLI commands use the owner credential; the MCP entry point requires an explicit project grant. `OPENCONTEXT_HOME` can override storage for development, and `OPENCONTEXT_TOKEN` supplies an ephemeral fixture credential for process tests. Do not commit real credentials.

For a clearly labeled UI fixture image without creating production data:

```sh
.build/debug/OpenContextApp --snapshot "$PWD/artifacts/panel-preview.png"
```

## Implemented and remaining

Implemented: menu-bar shell; separate settings window; global shortcut; explicit folder authorization; persistent project isolation; manual create/edit/delete; approval/rejection/superseded status; provenance and edit history; FTS5 retrieval; bounded context; best-effort secret detection; deduplication; pause/resume; Keychain grants and revocation; JSON export; project archive/delete; manual Claude Code/Codex configuration previews; stdio MCP negotiation and schemas.

Remaining before a public release: real-client compatibility matrix, supported macOS 15/Intel runtime checks, automatic conflict detection and linked supersession, pagination/source filters, restore/unarchive UI, retention policies, launch at login, configurable menu-bar readings, notifications, signed automatic updates, Homebrew cask, accessibility audit, and performance profiling. There is no vector search, transcript ingestion, automatic approval, cloud processing, or synchronization.

See [architecture](docs/architecture.md), [integrations](docs/integrations.md), [privacy](docs/privacy.md), [threat model](docs/threat-model.md), and [validation](docs/validation.md).

## License

MIT; see [LICENSE](LICENSE).

## Product website

The responsive Next.js/Tailwind product site lives in [website/](website/README.md). It includes an interactive sample-memory preview, setup dialogs, native app screenshot, and static documentation.

```sh
cd website
npm ci
npm run dev
```

Run `npm run build` for a static export in `website/out/`. The website does not connect to the native service or access real memory.
