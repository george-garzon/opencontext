# Contributing

Use macOS 15+, Xcode, and Swift 6+. Run `./scripts/swift.sh test` and `python3 scripts/smoke.py` before proposing changes. Keep fixtures in isolated temporary storage. Do not connect real clients, change user configuration, add telemetry, or collect transcripts as part of tests.

Keep permission checks in the service and storage layer. The bridge must never gain approval or destructive tools. Document schema migrations, lifecycle changes, client-version verification, and privacy tradeoffs. Use native UI and system semantic colors. Never claim a working release, connection, or performance result without evidence.
