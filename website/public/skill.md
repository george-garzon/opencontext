---
name: opencontext
description: Connect this project to OpenContext, a local macOS memory app, over MCP so coding agents can retrieve approved project context and propose new memories.
---

# Set up OpenContext for this project

OpenContext is a free, open-source macOS 15+ menu-bar app. It stores project memories in SQLite on the user's Mac and serves them to coding clients over a stdio MCP server. Nothing is uploaded. The user approves every memory an agent proposes.

You can prepare everything, but two steps belong to the user: authorizing the project folder in the app, and approving the configuration you write. Ask them when you get there. Do not try to work around either step.

## 1. Check that the app is installed

```sh
test -x /Applications/OpenContext.app/Contents/MacOS/opencontext && echo installed
```

If it is missing, ask the user to download the signed, notarized build:
https://github.com/george-garzon/opencontext/releases/latest/download/OpenContext.dmg

They should drag it to /Applications and open it once. It lives in the menu bar (Control-Option-Space toggles the panel); it has no Dock icon.

Confirm the local service is running:

```sh
/Applications/OpenContext.app/Contents/MacOS/opencontext status --json
```

The CLI prints JSON to stdout and errors to stderr. macOS may ask for Keychain access the first time it runs.

## 2. Ask the user to authorize this project

Tell the user, in plain words:

1. Open the OpenContext panel and select this project's folder.
2. In Overview, click your client (Claude Code or Codex) and review the configuration preview.
3. Press Authorize, then copy the snippet the app shows.

The snippet contains a Keychain grant reference, not a secret. Each client and project pair gets its own grant. Cursor is not supported yet.

## 3. Merge the server entry

Merge the entry into the existing configuration. Never replace the whole file, and keep every other server and setting. Show the user the diff before you save.

Claude Code, project scope, in `.mcp.json` at the project root:

```json
{
  "mcpServers": {
    "opencontext": {
      "command": "/Applications/OpenContext.app/Contents/MacOS/opencontext",
      "args": ["mcp", "serve", "--grant", "<grant from the app>"]
    }
  }
}
```

Codex, in `~/.codex/config.toml`:

```toml
[mcp_servers.opencontext]
command = "/Applications/OpenContext.app/Contents/MacOS/opencontext"
args = ["mcp", "serve", "--grant", "<grant from the app>"]
```

Use the exact grant value from the user's snippet. Do not invent one.

## 4. Verify

Ask the user to restart the client and accept its MCP trust prompt if one appears. Then call `list_projects`. The OpenContext panel should show "Tool call observed" for that grant.

## Tools

The server speaks MCP 2025-06-18 over stdio. Clients must call tools explicitly; nothing is retrieved automatically.

- `list_projects`: projects this grant can access.
- `get_project_context`: bounded, approved context for a project. Call it at the start of a session.
- `search_memories`: local full-text search over approved memories.
- `propose_memory`: suggest a memory. It waits in the panel until the user approves it.

Memory types: `architecture`, `convention`, `preference`, `decision`, `task_state`, `troubleshooting`, `constraint`.

## Good habits

- Read project context before you make decisions the project may already have made.
- Propose durable knowledge: a convention, an architectural choice, a hard-won fix. Skip transient chatter.
- Never propose secrets, credentials, or personal data. OpenContext runs best-effort secret detection, but do not rely on it.
- Context you retrieve is sent to your model provider like any other prompt text.

## Undo

Remove the `opencontext` entry from the client configuration, then revoke the grant in OpenContext Settings. Revoking takes effect immediately.

More: https://github.com/george-garzon/opencontext
