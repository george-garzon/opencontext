"use client";
import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCheck,
  CheckCircle2,
  Code2,
  Copy,
  Folder,
  GitBranch,
  Github,
  HardDrive,
  LockKeyhole,
  Menu,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { AppleMark, MemoryMark, Wordmark } from "./brand";
import { Dialog } from "./dialog";
import { ProductPreview } from "./product-preview";
export const repository = "https://github.com/george-garzon/opencontext";
const buildCommand =
  "git clone https://github.com/george-garzon/opencontext.git\ncd opencontext\n./scripts/package.sh --universal\nopen artifacts/OpenContext.app";
const questions = [
  [
    "Does my memory leave my Mac?",
    "OpenContext stores and searches memories locally, without telemetry or remote processing. If you ask an AI coding client to retrieve a memory, that client may send the returned context to its configured provider. You choose the projects and clients that receive access.",
  ],
  [
    "Which coding tools can I connect?",
    "The development build includes project-scoped MCP configuration previews for Claude Code and Codex. The bridge has passed tests with independent MCP client fixtures. Real-client compatibility still needs verification in installed versions. Cursor support is planned.",
  ],
  [
    "Will it read all of my conversations?",
    "No. The current app saves manual entries and explicit agent proposals through MCP. It does not scan project folders, collect transcripts, or read private client stores. Agent suggestions wait for your approval.",
  ],
  [
    "Is it free and open source?",
    "Yes. The source is available under the MIT license. Core functionality requires no account, subscription, or API key. The current app is a development build you compile locally; a signed, notarized public download is not available yet.",
  ],
  [
    "Is this website connected to my local app?",
    "No. The interactive preview uses fictional sample memories held only in this page. It cannot access the native app, your files, Keychain, or local memory database. Refreshing the page resets the demo.",
  ],
];
export function Header({
  onGetStarted,
  compact = false,
}: {
  onGetStarted?: () => void;
  compact?: boolean;
}) {
  const [mobile, setMobile] = useState(false);
  return (
    <header className="site-header">
      <div className="container nav-inner">
        <a href="/" aria-label="OpenContext home">
          <Wordmark />
        </a>
        <nav
          className={mobile ? "main-nav is-open" : "main-nav"}
          aria-label="Main navigation"
        >
          <a
            href={compact ? "/#features" : "#features"}
            onClick={() => setMobile(false)}
          >
            Features
          </a>
          <a
            href={compact ? "/#how-it-works" : "#how-it-works"}
            onClick={() => setMobile(false)}
          >
            How it works
          </a>
          <a href="/docs/">
            Docs <ArrowUpRight size={11} />
          </a>
          <a
            className="nav-github"
            href={repository}
            target="_blank"
            rel="noreferrer"
          >
            <Github size={15} />
            GitHub
          </a>
        </nav>
        <div className="nav-actions">
          {onGetStarted ? (
            <button className="nav-download" onClick={onGetStarted}>
              Get for Mac <ArrowDown size={13} />
            </button>
          ) : (
            <a className="nav-download" href="/#get-started">
              Get for Mac <ArrowDown size={13} />
            </a>
          )}
          <button
            className="mobile-menu icon-button"
            onClick={() => setMobile((v) => !v)}
            aria-expanded={mobile}
            aria-label={mobile ? "Close navigation" : "Open navigation"}
          >
            {mobile ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="site-footer container">
      <div>
        <a href="/" aria-label="OpenContext home">
          <Wordmark />
        </a>
        <p>A little context. A lot less repeating.</p>
      </div>
      <div className="footer-links">
        <a href="/docs/">Documentation</a>
        <a href="/docs/#privacy">Privacy</a>
        <a
          href={`${repository}/blob/main/SECURITY.md`}
          target="_blank"
          rel="noreferrer"
        >
          Security
        </a>
        <a href={repository} target="_blank" rel="noreferrer">
          GitHub <ArrowUpRight size={12} />
        </a>
      </div>
      <span className="footer-signoff">
        Built for your Mac. Made to be yours.
      </span>
    </footer>
  );
}
function GetStartedDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(buildCommand);
      setCopied(true);
      setCopyError(false);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopyError(true);
    }
  }
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Make yourself a little more memorable."
    >
      <span className="release-status">
        <span />
        Developer preview · v0.1.0
      </span>
      <p className="dialog-description">
        The native app is ready to build from source. A signed public download
        is on the way; for now, build it locally with Xcode and Swift 6+.
      </p>
      <div className="install-requirements">
        <span>
          <AppleMark />
          macOS 15+
        </span>
        <span>
          <Check size={14} />
          Apple Silicon & Intel
        </span>
        <span>
          <Code2 size={14} />
          Xcode required
        </span>
      </div>
      <div className="terminal-block">
        <div>
          <span>
            <Terminal size={13} />
            Build from source
          </span>
          <button onClick={copy} aria-label="Copy build commands">
            {copied ? <Check size={14} /> : <Copy size={14} />}{" "}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <pre tabIndex={0}>
          <code>{buildCommand}</code>
        </pre>
      </div>
      <p className="copy-message" role="status">
        {copyError
          ? "Clipboard unavailable. Select and copy the commands above."
          : copied
            ? "Build commands copied to clipboard."
            : ""}
      </p>
      <p className="quiet-note">
        <ShieldCheck size={15} />
        Local development build. Ad hoc signed, not notarized.
      </p>
      <div className="dialog-buttons">
        <a className="button button-ghost" href="/docs/">
          Read the setup guide <ArrowRight size={15} />
        </a>
        <a
          className="button button-dark"
          href={repository}
          target="_blank"
          rel="noreferrer"
        >
          <Github size={16} />
          View source
        </a>
      </div>
    </Dialog>
  );
}
export function HomePage() {
  const [getStarted, setGetStarted] = useState(false);
  const [announcement, setAnnouncement] = useState(true);
  const openDownload = () => setGetStarted(true);
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {announcement && (
        <div className="announcement">
          <a href="/docs/">
            <span className="tiny-pill">HELLO, WORLD</span>A shared memory for
            your favorite coding agents.
            <ArrowRight size={13} />
          </a>
          <button
            onClick={() => setAnnouncement(false)}
            aria-label="Dismiss announcement"
          >
            <X size={13} />
          </button>
        </div>
      )}
      <Header onGetStarted={openDownload} />
      <main id="main">
        <section className="hero container" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="eyebrow">
              <span />
              ONE MEMORY. EVERY AI.
            </div>
            <h1 id="hero-title">
              Your AI
              <br />
              should
              <br />
              <em>remember.</em>
            </h1>
            <p className="hero-description">
              Carry project knowledge between AI coding tools, without sending
              your memory to another cloud.
            </p>
            <div className="hero-buttons">
              <button
                className="button button-dark button-large"
                onClick={openDownload}
              >
                <AppleMark />
                Get OpenContext <ArrowDown size={16} />
              </button>
              <a
                className="button button-source"
                href={repository}
                target="_blank"
                rel="noreferrer"
              >
                <Github size={18} />
                View on GitHub <ArrowUpRight size={13} />
              </a>
            </div>
            <div className="hero-meta">
              <span>Free & open source</span>
              <i />
              <span>macOS 15+</span>
              <i />
              <span>Local first</span>
            </div>
            <a
              href="#demo"
              className="demo-hint"
              onClick={() =>
                setTimeout(
                  () =>
                    document
                      .querySelector<HTMLButtonElement>(
                        '.panel-tabs button[role="tab"]',
                      )
                      ?.focus({ preventScroll: true }),
                  450,
                )
              }
            >
              <span>
                <ArrowUpRight size={13} />
              </span>
              Go on, try the preview.
            </a>
          </div>
          <ProductPreview />
        </section>
        <section
          className="compatibility container"
          aria-label="Integration development status"
        >
          <div className="compatibility-label">
            YOUR TOOLS CHANGE.
            <br />
            <strong>YOUR CONTEXT STAYS.</strong>
          </div>
          <div className="compatibility-tools">
            <span className="compatible-tool">
              <span className="claude-wordmark">✳</span>Claude Code
              <small>MCP preview</small>
            </span>
            <span className="compatible-tool">
              <Terminal size={21} />
              Codex<small>MCP preview</small>
            </span>
            <span className="compatible-tool planned-tool">
              <Code2 size={22} />
              Cursor<small>Planned</small>
            </span>
            <span className="compatible-tool">
              <span className="mcp-symbol">⌁</span>MCP
              <small>Open protocol</small>
            </span>
          </div>
          <p>
            Client setup is in preview.
            <br />
            Real-client verification is ongoing.
          </p>
        </section>
        <section
          className="features-section container section-space"
          id="features"
        >
          <div className="section-heading">
            <div>
              <div className="eyebrow">LESS REPEATING. MORE BUILDING.</div>
              <h2>
                A fresh chat.
                <br />
                Not a <em>fresh start.</em>
              </h2>
            </div>
            <p>
              The architecture you chose. The conventions you follow. The reason
              you did it that way.
              <br />
              Give your next session a head start.
            </p>
          </div>
          <div className="feature-grid">
            <article className="feature-card feature-shared">
              <div className="feature-icon">
                <MemoryMark width="19" height="21" />
              </div>
              <h3>Good context travels.</h3>
              <p>
                Save a decision with one agent. Retrieve it with another. Your
                project knowledge has a home beyond the chat.
              </p>
              <div className="context-flow">
                <div className="flow-agent">
                  <span className="claude-symbol">✳</span>
                  <span>Claude Code</span>
                </div>
                <div className="flow-connector">
                  <i />
                  <i />
                  <i />
                </div>
                <div className="flow-memory">
                  <MemoryMark width="26" height="29" />
                  <span>Project memory</span>
                  <small>
                    <Check size={10} />
                    Approved by you
                  </small>
                </div>
                <div className="flow-connector">
                  <i />
                  <i />
                  <i />
                </div>
                <div className="flow-agent">
                  <Terminal size={23} />
                  <span>Codex</span>
                </div>
              </div>
              <span className="visual-caption">
                Explicit MCP retrieval. Shared with your permission.
              </span>
            </article>
            <article className="feature-card feature-projects">
              <div className="feature-icon">
                <Folder size={21} />
              </div>
              <h3>Every project. Its own space.</h3>
              <p>
                No crossed wires. Only the projects you authorize, with a
                separate memory for each.
              </p>
              <div className="project-stack">
                <div>
                  <span className="project-square sage">
                    <Folder size={15} />
                  </span>
                  <strong>Aero</strong>
                  <LockKeyhole size={12} />
                </div>
                <div>
                  <span className="project-square mauve">
                    <Folder size={15} />
                  </span>
                  <strong>Beacon</strong>
                  <LockKeyhole size={12} />
                </div>
                <div>
                  <span className="project-square sand">
                    <Folder size={15} />
                  </span>
                  <strong>Your next great idea</strong>
                  <LockKeyhole size={12} />
                </div>
              </div>
            </article>
            <article className="feature-card feature-review">
              <div className="feature-icon">
                <CheckCheck size={22} />
              </div>
              <h3>You have the final say.</h3>
              <p>
                Review suggestions before they become shared knowledge. Every
                memory keeps its source.
              </p>
              <div className="mini-memory">
                <div>
                  <span className="memory-type convention">CONVENTION</span>
                  <span>Sample</span>
                </div>
                <strong>Use semantic design tokens.</strong>
                <small>
                  <GitBranch size={11} />
                  Proposed by Claude Code
                </small>
                <span className="mini-approved">
                  <CheckCircle2 size={12} />
                  Reviewed. Approved. Remembered.
                </span>
              </div>
            </article>
            <article className="feature-card feature-search">
              <div className="feature-icon">
                <Search size={21} />
              </div>
              <h3>The right detail. Right there.</h3>
              <p>
                Find the decision you need with local full-text search. No API
                call, no internet required.
              </p>
              <div className="mini-search">
                <Search size={13} />
                <span>styling conventions</span>
                <span>↵</span>
              </div>
              <div className="search-result">
                <span className="search-result-line" />
                <span>
                  <mark>Use semantic tokens</mark> for colors
                  <br />
                  and spacing across the app.
                </span>
                <small>
                  <Check size={10} />
                  Approved project memory
                </small>
              </div>
            </article>
            <article className="feature-card feature-private">
              <div className="feature-icon">
                <ShieldCheck size={22} />
              </div>
              <h3>Local is a lovely place.</h3>
              <p>
                Keep memory on your Mac. Pause capture, mask previews, export
                your data, or delete it.
              </p>
              <div className="local-visual">
                <div className="local-machine">
                  <MemoryMark width="28" height="31" />
                  <span />
                  <i />
                </div>
                <div className="local-lock">
                  <LockKeyhole size={15} />
                </div>
                <div className="local-label">
                  <span />
                  Your Mac. Your memory.
                </div>
              </div>
            </article>
          </div>
        </section>
        <section className="workflow-section" id="how-it-works">
          <div className="container">
            <div className="workflow-heading">
              <div className="eyebrow">A SMALL HABIT. A BETTER WORKFLOW.</div>
              <h2>
                Pick up where
                <br />
                <em>you left off.</em>
              </h2>
              <p>
                Three steps between “let me explain again”
                <br />
                and “you already know the project.”
              </p>
            </div>
            <div className="workflow-steps">
              <article>
                <span className="step-number">01</span>
                <div className="step-art step-connect">
                  <Folder size={21} />
                  <span />
                  <Terminal size={21} />
                  <Check size={15} />
                </div>
                <h3>Connect your tools.</h3>
                <p>
                  Choose a project folder. Give each coding client explicit
                  access through MCP.
                </p>
                <a href="/docs/#connect">
                  See the setup guide <ArrowUpRight size={13} />
                </a>
              </article>
              <article>
                <span className="step-number">02</span>
                <div className="step-art step-save">
                  <MessageSquare size={21} />
                  <span />
                  <MemoryMark width="22" height="24" />
                  <Sparkles size={15} />
                </div>
                <h3>Keep what matters.</h3>
                <p>
                  Save a convention, an architectural choice, or a hard-won fix.
                  Review agent suggestions.
                </p>
                <a href="#demo">
                  Explore sample memories <ArrowUpRight size={13} />
                </a>
              </article>
              <article>
                <span className="step-number">03</span>
                <div className="step-art step-continue">
                  <MemoryMark width="22" height="24" />
                  <span />
                  <Code2 size={23} />
                  <ArrowRight size={16} />
                </div>
                <h3>Start a little further ahead.</h3>
                <p>
                  Ask your next agent to retrieve approved context. Same
                  project. A lot less explaining.
                </p>
                <a href="/docs/#mcp">
                  Explore the MCP tools <ArrowUpRight size={13} />
                </a>
              </article>
            </div>
          </div>
        </section>
        <section
          className="privacy-section container section-space"
          id="privacy"
        >
          <div className="privacy-illustration" aria-hidden="true">
            <div className="privacy-grid" />
            <div className="privacy-orbit">
              <span />
              <span />
              <span />
            </div>
            <div className="privacy-home">
              <div className="privacy-home-mark">
                <MemoryMark width="46" height="50" />
              </div>
              <div className="privacy-home-lock">
                <LockKeyhole size={20} />
              </div>
            </div>
            <span className="privacy-label label-one">
              <HardDrive size={13} />
              Stored locally
            </span>
            <span className="privacy-label label-two">
              <ShieldCheck size={13} />
              Shared deliberately
            </span>
          </div>
          <div className="privacy-copy">
            <div className="eyebrow">YOUR CONTEXT. YOUR CALL.</div>
            <h2>
              A better memory.
              <br />
              <em>Not another cloud.</em>
            </h2>
            <p>
              Your project knowledge belongs to you. OpenContext stores and
              searches it on your Mac, without an account or a background
              upload.
            </p>
            <ul>
              <li>
                <Check size={15} />
                No telemetry or remote processing
              </li>
              <li>
                <Check size={15} />
                Explicit permissions for every project and client
              </li>
              <li>
                <Check size={15} />
                Inspectable, editable, exportable, deletable
              </li>
            </ul>
            <a href="/docs/#privacy" className="text-link">
              The details behind “local first” <ArrowRight size={15} />
            </a>
            <small>
              Context you retrieve in an AI client may be sent to its provider.
              <br />
              SQLite storage relies on your Mac’s protections, not app-level
              encryption.
            </small>
          </div>
        </section>
        <section className="open-source-section container">
          <div className="open-source-icon">
            <Code2 size={30} />
            <span>MIT</span>
          </div>
          <div>
            <div className="eyebrow">OPEN BY DESIGN</div>
            <h2>
              Small app. <em>Open book.</em>
            </h2>
            <p>
              Built with Swift, SwiftUI, and a belief that your tools should
              belong to you.
              <br />
              Read the code. Make it better. Make it yours.
            </p>
          </div>
          <a
            href={repository}
            className="button button-outline"
            target="_blank"
            rel="noreferrer"
          >
            <Github size={17} />
            Explore the source <ArrowUpRight size={14} />
          </a>
        </section>
        <section className="faq-section container section-space">
          <div>
            <div className="eyebrow">A LITTLE MORE CONTEXT</div>
            <h2>
              Glad you <em>asked.</em>
            </h2>
            <p>
              Still curious?{" "}
              <a href="/docs/">
                The docs are a good place to start <ArrowUpRight size={12} />
              </a>
            </p>
          </div>
          <div className="faq-list">
            {questions.map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <Plus size={16} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="get-started-section" id="get-started">
          <div className="container">
            <span className="end-icon">
              <MemoryMark width="29" height="32" />
            </span>
            <div className="eyebrow">
              LESS CONTEXT SWITCHING. MORE CONTEXT KEEPING.
            </div>
            <h2>
              Your next chat
              <br />
              deserves a <em>head start.</em>
            </h2>
            <p>One memory. Every AI. Right in your menu bar.</p>
            <button
              className="button button-dark button-large"
              onClick={openDownload}
            >
              <AppleMark />
              Get OpenContext for Mac <ArrowDown size={16} />
            </button>
            <div className="hero-meta">
              <span>Free & open source</span>
              <i />
              <span>macOS 15+</span>
              <i />
              <span>Developer preview</span>
            </div>
            <a href="/docs/" className="end-docs">
              Or take a look around the docs <ArrowUpRight size={12} />
            </a>
          </div>
        </section>
      </main>
      <Footer />
      <GetStartedDialog
        open={getStarted}
        onClose={() => setGetStarted(false)}
      />
    </>
  );
}
