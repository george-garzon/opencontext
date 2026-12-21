"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";

const integrations = [
  { name: "Claude Code", logo: "claudecode-color", status: "MCP preview" },
  { name: "Codex", logo: "codex", status: "MCP preview" },
  { name: "Cursor", logo: "cursor", status: "Coming soon" },
  { name: "MCP", logo: "mcp", status: "Open protocol" },
];

export function IntegrationCarousel() {
  const [paused, setPaused] = useState(false);

  return (
    <div className="integration-carousel" data-paused={paused}>
      <div className="compatibility-tools">
        <div className="integration-track">
          {[0, 1].map((copy) => (
            <ul
              className="integration-group"
              key={copy}
              aria-label={copy === 0 ? "Tools and availability" : undefined}
              aria-hidden={copy === 1 ? true : undefined}
            >
              {integrations.map(({ name, logo, status }) => (
                <li className="compatible-tool" key={name}>
                  <img
                    className={
                      logo.endsWith("-color") ? undefined : "mono-logo"
                    }
                    src={`/images/integrations/${logo}.svg`}
                    alt=""
                    width={28}
                    height={28}
                  />
                  <span>{name}</span>
                  <small
                    className={
                      status === "Coming soon" ? "coming-soon" : undefined
                    }
                  >
                    {status}
                  </small>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <button
        className="integration-motion-toggle"
        type="button"
        aria-label={paused ? "Play logo carousel" : "Pause logo carousel"}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? <Play size={12} /> : <Pause size={12} />}
      </button>
    </div>
  );
}
