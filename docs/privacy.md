# Privacy

Memory and minimal source references stay in `~/Library/Application Support/OpenContext/` by default. Projects require an explicit folder selection. Authorizing a folder does not scan it. Agent submissions require a separate project/client grant and are suggestions until reviewed. Global memories and automatic approval are not implemented.

No telemetry, remote inference, remote embeddings, conversation ingestion, API key, account, network listener, or automatic updater is included. Authorized coding clients can send retrieved context to their configured AI provider. Removing memory cannot retract that context.

Owner and per-client secrets live in macOS Keychain. Only a SHA-256 digest of each client capability is stored in SQLite. Source content hashes identify submitted text; they are not a confidence or truth guarantee. Runtime owner credentials are passed to the child service via environment. Same-user process inspection/malware remains outside the isolation boundary. Development builds may prompt for Keychain access across binaries or after a rebuild; stable Developer ID signing and access-control validation are release requirements.

SQLite is not encrypted. Rely on macOS account protections and FileVault. Secret detection is heuristic and misses some formats. Do not save passwords, tokens, or keys. Privacy mode hides project names and memory previews in the panel; opening a detail/editor or settings intentionally exposes data. It does not prevent screenshots.

Pause prevents agent proposals. Approved retrieval and deliberate manual editing remain available. Revoke a grant to block a client's retrieval. Quitting stops the service and all retrieval until the app is reopened.

Memory edit history is kept until deletion. Logical deletion removes the record, associated provenance/history, and active search results, then checkpoints WAL. Secure-delete is enabled; forensic erasure of all FTS segments, SSD blocks, system snapshots, backups, and existing exports is not guaranteed. There are no app-managed backups or retention jobs. Remove exported files and system backups separately. Archived projects retain their data locally and revoke existing grants.
