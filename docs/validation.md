# Validation record

Local verification on 2026-12-19, Apple Silicon (`arm64-apple-macosx26.0`), Apple Swift 6.4.4, Xcode macOS 27.3 SDK. This is the development environment, not a macOS 15 compatibility claim.

- Debug and optimized release compilation succeeded. The final app, service, and CLI are universal arm64/x86_64 binaries, built per architecture and combined with lipo; runtime verification used arm64.
- XCTest: **13 tests, 0 failures**. Covers SQLite schema initialization/reopening; manual CRUD/provenance/history; normalization and deduplication; two-client approval and persistence; unapproved/rejected/superseded/deleted exclusion; scope and owner-only enforcement, including extra proposal arguments; grant revocation; project deletion; pause persistence/retrieval; best-effort secret/size validation; hostile memory content as untrusted data; escaped FTS syntax; context budget; MCP negotiation, schemas, protocol errors, and unavailable service.
- Process smoke test passed against both debug executables and the packaged optimized executables: private Unix socket; independent client A proposal and client B retrieval; UI-equivalent owner approval; restart persistence; unauthorized scope denial; deletion; malformed JSON-RPC handling; directory/socket permissions. Tests use temporary fixtures, not user data or Keychain.
- Native SwiftUI/AppKit panel rendered and was visually inspected. `artifacts/panel-preview.png` is explicitly labeled fixture data. This is a layout check, not a full accessibility/interactive audit.
- Deep/strict ad hoc code-signature verification and Info.plist validation passed.
- App bundle packaging includes the app, CLI, service, Info.plist, and an original icon. It uses ad hoc local signing; no Developer ID certificate, notarization, DMG, published download, or update feed exists.

Runtime sandbox restrictions required the process smoke tests and native preview rendering to run outside the agent sandbox. They did not access client configurations or real memories. SwiftPM default cache paths and the toolchain's experimental Xcode build engine did not work reliably in this environment; the checked-in wrapper uses workspace caches and the native build engine. The native engine flag is deprecated in this toolchain.

Not verified: installed Claude Code/Codex configurations or actual provider sessions; Keychain authorization UX across stable signed binaries; macOS 15 runtime; Intel runtime; VoiceOver/keyboard audit beyond native controls; launch-at-login; automatic conflict detection; p95 search latency or combined idle RSS. No performance or efficiency claims are made. The target under 100 MB idle RSS and p95 under 200 ms at 10,000 memories remains unmeasured.

## Product website

The Next.js/React/Tailwind website was implemented with a static homepage, documentation route, source-build dialog, labeled native screenshot, and interactive in-page fixtures. Production build and TypeScript checks passed. Ten Playwright checks passed, covering demo state changes, project isolation in the preview, memory search/approval/removal, privacy/pause, dialog focus and Escape behavior, docs navigation, runtime errors, responsive layouts at 375/768/1440 px, and automated WCAG AA scans on the homepage, docs, and setup dialog. No horizontal page overflow was detected at those widths. Desktop and phone screenshots were visually inspected.

This website does not connect to the native service or expose real project memory. Preview changes are ephemeral and reset on reload. The Mac CTA supplies source-build commands; no unverified download or release is advertised. Static output is in the ignored `website/out/` directory. Browser screenshots/reports stay in ignored `website/test-results/`. Browser verification used a locally cached Chromium executable outside the agent sandbox. Automated accessibility results do not replace a full manual accessibility audit.

## Website interface validation

The website uses a menu-bar-style header, a light neutral palette, self-hosted OpenRunde Regular/Medium/Semibold/Bold fonts, original SVG artwork, and rounded content panels. The font's SIL Open Font License is retained beside the font files. Header readings track fixture-state changes, and its appearance toggle is covered by a browser check.

Desktop type uses a 36/40 hero, 30/36 section and CTA headings, 18/28 introductory text, 16/24 body text, and 14/17.5 controls and footer links. The closing CTA contains original decorative sample-memory cards; the footer provides grouped resource navigation. Small text on lavender uses a stronger neutral foreground role for accessible contrast. See [design system](design-system.md).

The optimized build, TypeScript, and formatting checks passed. All 12 Playwright checks passed, including the closing-CTA/footer navigation check, automated accessibility scans, header appearance and fixture-state changes, and layouts at 375/768/1440px. Font rendering was checked in the browser.

## Landing-page artwork integration

Added four user-supplied transparent PNGs for the hero, shared-memory feature, privacy section, and closing CTA. Original file data and transparency were preserved. The interactive preview now has a separate section below the hero/integration strip. The artwork was inspected in Chromium at 1440px and 375px, with successful image decoding confirmed for visible assets; the decorative CTA image remains hidden and unloaded on the phone layout. The production build, TypeScript, and all 12 browser/accessibility checks passed after integration.
