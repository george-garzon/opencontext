# Integrations

The implementation explicitly supports MCP stdio protocol version **2025-06-18** with JSON-RPC 2.0, newline framing, initialize/initialized, ping, tools/list, and tools/call. Unsupported protocol versions receive the implemented version during negotiation; the client must decide whether it can continue. Unsupported methods return -32601; malformed JSON returns -32700; invalid arguments return -32602. There are no resources, prompts, subscriptions, HTTP transport, batch requests, or implicit retrieval hooks.

Claude Code project configuration is a `.mcp.json` object with `mcpServers.opencontext.command` and `args`. Codex user configuration is a `[mcp_servers.opencontext]` TOML section with `command` and `args`. The app generates absolute paths to its bundled CLI and a Keychain grant account argument. The snippet contains no bearer secret. Never replace an entire existing config with this snippet: merge the server entry and preserve all other settings.

References checked during implementation:

- [Claude Code MCP documentation](https://code.claude.com/docs/en/mcp): stdio setup, project scope, JSON configuration, and undo.
- [Codex configuration reference](https://developers.openai.com/codex/config-reference/): TOML MCP server configuration.
- [MCP transport specification](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports): stdin/stdout framing and clean stdout.

The app never reads credentials, undocumented client stores, or transcripts. It never modifies your client configuration. Backup/restore is manual, since the app performs no file writes to client stores. After merging the configuration, restart the client, approve its MCP/project trust prompt if needed, and invoke `list_projects`.

A grant means **authorized**, not connected. “Awaiting client” means no authenticated service request was observed for that grant. “Tool call observed” means a valid service request arrived, not that the client remains connected now or passed a full health check. Settings shows the latest observation timestamp. Revoke removes service authorization immediately, even if the config is still installed. Use one grant per client/project. A new setup preview creates a new Keychain credential, but does not authorize it until you press Authorize.

Fixture tests demonstrate interoperability between independent MCP processes, not successful installed Claude Code/Codex sessions. That final check requires each installed client and its actual trust/configuration flow. Cursor is planned and cannot be authorized in this build.
