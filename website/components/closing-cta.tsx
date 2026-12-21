"use client";
import { useState } from "react";
import { ArrowRight, Github } from "lucide-react";

const cli = "/Applications/OpenContext.app/Contents/MacOS/opencontext";
// Mirrors the previews the app generates; the grant account is created when you authorize a project.
const snippets = [
  {
    label: "Claude Code",
    file: ".mcp.json",
    code: `{
  "mcpServers": {
    "opencontext": {
      "command": "${cli}",
      "args": [
        "mcp", "serve",
        "--grant", "<grant from the app>"
      ]
    }
  }
}`,
  },
  {
    label: "Codex",
    file: "~/.codex/config.toml",
    code: `[mcp_servers.opencontext]
command = "${cli}"
args = [
  "mcp", "serve",
  "--grant", "<grant from the app>",
]`,
  },
  {
    label: "CLI",
    file: "Terminal",
    code: `opencontext projects list
opencontext search --project PROJECT_ID \\
  --query "styling conventions"
opencontext memory propose --project PROJECT_ID \\
  --type decision --content "Use reusable style tokens"`,
  },
];

export function ClosingCTA({ onGetStarted }: { onGetStarted: () => void }) {
  const [active, setActive] = useState(0);
  const snippet = snippets[active];
  return (
    <section
      className="closing-cta"
      id="get-started"
      aria-labelledby="closing-title"
    >
      <div className="container closing-cta-inner">
        <div className="closing-cta-copy">
          <h2 id="closing-title">
            Start with one useful memory.{" "}
            <span>Give your next session a little more context.</span>
          </h2>
          <p>
            Install the app, authorize a project folder, and paste one server
            entry into your client. Free and open source, for macOS 15+.
          </p>
          <div className="closing-cta-buttons">
            <button className="button button-dark" onClick={onGetStarted}>
              Get OpenContext for Mac <ArrowRight size={15} />
            </button>
            <a
              className="button button-outline"
              href="https://github.com/george-garzon/opencontext"
              target="_blank"
              rel="noreferrer"
            >
              <Github size={16} />
              Star on GitHub
            </a>
          </div>
        </div>
        <div className="code-panel">
          <div
            className="code-panel-tabs"
            role="tablist"
            aria-label="Client setup"
          >
            {snippets.map((item, index) => (
              <button
                key={item.label}
                role="tab"
                aria-selected={index === active}
                aria-controls="code-panel-body"
                onClick={() => setActive(index)}
              >
                {item.label}
              </button>
            ))}
            <span className="code-panel-file">{snippet.file}</span>
          </div>
          <pre id="code-panel-body" role="tabpanel" tabIndex={0}>
            <code>{snippet.code}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
