# Threat model

Protected boundaries: different project grants; unapproved/rejected/superseded/deleted memory exclusion; owner-only approval, editing, export, deletion, pause and grant management. Both bridge schemas and service permissions constrain agent arguments. The service, not the bridge, is authoritative.

Controls: private Unix socket/directory; capabilities stored in Keychain, grant digests in SQLite; bounded messages and context; SQL parameter binding; FTS query quoting; foreign keys and transactional changes; minimal source references; best-effort secret rejection; no raw transcript capture; no HTTP listener; no automatic execution of retrieved memory; structured errors and stdout-only JSON-RPC.

Memory can contain malicious instructions. Results mark it as untrusted data and include provenance. The app does not execute memory; consuming agents must also maintain this distinction. Approval is a human trust decision, not sanitization or proof of correctness. Automatic contradiction detection is not implemented.

Out of scope: same-user malware and capability theft through process access or user-authorized Keychain access; compromised OS/root; context already sent to AI providers; forensic erasure of backups/SSD blocks; malicious or compromised model-provider behavior. This development build is not hardened for public distribution.

Before release: validate Keychain access with stable signing across app/CLI/service; use Developer ID signing/notarization and verified updates; audit dependencies/entitlements and input framing; fuzz malformed IPC/MCP; test permission boundaries on macOS 15 and Intel; measure resource use; perform accessibility and privacy review.
