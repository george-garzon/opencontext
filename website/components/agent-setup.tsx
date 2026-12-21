"use client";
import { useEffect, useState } from "react";
import { ArrowUpRight, Check, ChevronRight, Copy } from "lucide-react";

// The site is a static export served from more than one host, so the
// prompt names whichever origin the visitor is on.
function usePrompt() {
  const [host, setHost] = useState("");
  useEffect(() => setHost(window.location.host), []);
  const path = host ? `${host}/skill.md` : "/skill.md";
  return `Install and connect OpenContext following ${path}`;
}

export function AgentSetup() {
  const prompt = usePrompt();
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }
  return (
    <section className="agent-setup" aria-labelledby="agent-setup-title">
      <div className="container agent-setup-inner">
        <h2 id="agent-setup-title">Let your agent set it up.</h2>
        <p>
          Point your agent at the OpenContext skill. It checks the app, walks
          you through authorizing your project, and merges the MCP entry into
          your client config, with agent-friendly pages it can read along the
          way.
        </p>
        <div className="agent-prompt">
          <ChevronRight size={14} strokeWidth={2.5} aria-hidden="true" />
          <span className="agent-prompt-text">{prompt}</span>
          <span className="agent-prompt-caret" aria-hidden="true" />
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? "Prompt copied" : "Copy prompt"}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
        </div>
        <div className="agent-setup-links">
          <a href="/llms.txt">
            llms.txt <ArrowUpRight size={14} />
          </a>
          <a href="/skill.md">
            Agent skill <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
