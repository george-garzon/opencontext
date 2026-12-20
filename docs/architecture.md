# Architecture

`OpenContextApp` owns an AppKit status item and transient popover with SwiftUI content. UI logic lives in an observable model; it performs service calls on a background queue. The bundle contains three differently named executables (macOS filesystems are commonly case insensitive).

`opencontext-service` is the sole database writer. It holds an exclusive flock, opens SQLite in WAL mode, applies schema version 1 transactionally, enables foreign keys and secure deletion, and exposes one bounded newline-framed request per Unix-socket connection. The directory is 0700 and the socket/database are 0600. Requests have a 4-second read/write timeout. An owner capability authorizes UI/CLI administration; hashed grant capabilities authorize narrow project-scoped agent operations.

The app starts the service as a child Process, passing the owner capability through its environment. A supervisor ends the service if the launching app dies. Normal Quit terminates it directly. No public HTTP port or account exists. The service serializes requests; an unresponsive same-user client can delay others until its timeout. Same-user malware is outside the capability isolation guarantee.

SMAppService was evaluated against the initial bundle/lifecycle needs. A launch agent would outlive Quit and introduce registration/approval and signing considerations. This development slice uses explicit app-owned child-process lifetime instead. Before adding optional login launch, implement/test SMAppService with a signed bundle; do not silently register a LaunchAgent or use undocumented launchctl workarounds.

`ContextCore` contains shared validation, paths, Keychain credentials, JSON/IPC, and MCP. `ContextStorage` owns schema, authorization, search, deduplication, and transactions and is independent of SwiftUI. Tests inject temporary storage and explicit fixture credentials. The CLI only speaks to the service and never writes SQLite.

FTS5 uses safely quoted Unicode words, OR matching, BM25 rank, and recency ordering. Agent retrieval includes only approved records within the bound grant; the result carries timestamps, provenance, and an untrusted-data marker. Whole records are included only if they fit the requested context character budget. Empty results remain empty. UI searches use FTS and show at most 200 matching records; project statistics cover the whole database. No embeddings or external dependencies.

Audit events retain previous content on edits. Deleting a memory removes its source and history; deleting a project cascades all scoped records and grants. Archiving hides the project and revokes its grants. Existing archive records remain in storage until a future restore/delete interface is added. Schema upgrades newer than this binary are rejected. SQLite schema/FTS declarations are idempotent on reopen.
