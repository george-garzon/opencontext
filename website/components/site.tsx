"use client";
import { useEffect, useState } from "react";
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
  LockKeyhole,
  Menu,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  Sun,
  Moon,
  Clock3,
  X,
} from "lucide-react";
import { AppleMark, MemoryMark, Wordmark } from "./brand";
import { Dialog } from "./dialog";
import { ProductPreview } from "./product-preview";
import { Footer } from "./site-footer";
import { ClosingCTA } from "./closing-cta";
import { IntegrationCarousel } from "./integration-carousel";
export { Footer };
export const repository = "https://github.com/george-garzon/opencontext";
// Always the newest non-prerelease build published by .github/workflows/release.yml.
export const downloadUrl = `${repository}/releases/latest/download/OpenContext.dmg`;
export const releasesUrl = `${repository}/releases`;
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
    "Yes. The source is available under the MIT license. Core functionality requires no account, subscription, or API key. Download the signed, notarized app from GitHub Releases, or build it from source.",
  ],
  [
    "Is this website connected to my local app?",
    "No. The interactive preview uses fictional sample memories held only in this page. It cannot access the native app, your files, Keychain, or local memory database. Refreshing the page resets the demo.",
  ],
];
const reasons = [
  {
    icon: Github,
    title: "MIT licensed",
    text: "Every line is on GitHub. Read it, fork it, or send a fix.",
  },
  {
    icon: LockKeyhole,
    title: "Local first",
    text: "Memories live in SQLite on your Mac. No telemetry, no remote processing.",
  },
  {
    icon: ShieldCheck,
    title: "Scoped access",
    text: "Each client gets a Keychain grant for one project. Revoke it anytime.",
  },
  {
    icon: CheckCheck,
    title: "You approve",
    text: "Agent suggestions wait for your review before they become shared memory.",
  },
];
export function Header({
  onGetStarted,
  compact = false,
  previewSummary = { saved: 3, pending: 2 },
}: {
  onGetStarted?: () => void;
  compact?: boolean;
  previewSummary?: { saved: number; pending: number };
}) {
  const [mobile, setMobile] = useState(false);
  const [daylight, setDaylight] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  function toggleAppearance() {
    const next = !daylight;
    setDaylight(next);
    document.documentElement.dataset.appearance = next ? "day" : "night";
  }
  return (
    <header className={scrolled ? "site-header is-scrolled" : "site-header"}>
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
        </nav>
        <div className="nav-actions">
          <button
            className="appearance-toggle"
            onClick={toggleAppearance}
            aria-label={
              daylight
                ? "Switch header to dark appearance"
                : "Switch header to light appearance"
            }
            aria-pressed={daylight}
          >
            {daylight ? <Moon size={17} /> : <Sun size={17} />}
          </button>
          <a
            className="header-memory-reading"
            href={compact ? "/#demo" : "#demo"}
            aria-label={`Open sample preview: ${previewSummary.saved} approved memories and ${previewSummary.pending} pending review`}
          >
            <span className="header-demo-label">DEMO</span>
            <MemoryMark width="14" height="16" />
            <strong>{previewSummary.saved} saved</strong>
            <span className="header-reading-divider" />
            <Clock3 size={13} />
            <span>{previewSummary.pending} to review</span>
          </a>
          <a
            className="header-repository"
            href={repository}
            target="_blank"
            rel="noreferrer"
          >
            <Github size={15} />
            <span>GitHub</span>
          </a>
          {onGetStarted && (
            <button className="header-get-started" onClick={onGetStarted}>
              Get for Mac
            </button>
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
        Developer preview
      </span>
      <p className="dialog-description">
        Download the app, open the disk image, and drag OpenContext to
        Applications. It runs in your menu bar.
      </p>
      <a className="button button-dark button-large dialog-download" href={downloadUrl}>
        <AppleMark />
        Download for Mac
      </a>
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
          <ShieldCheck size={14} />
          Signed & notarized
        </span>
      </div>
      <div className="terminal-block">
        <div>
          <span>
            <Terminal size={13} />
            Or build from source (Xcode, Swift 6+)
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
        Release builds are Developer ID signed and notarized by Apple. Builds
        you make from source are ad hoc signed and not notarized.
      </p>
      <div className="dialog-buttons">
        <a className="button button-ghost" href="/docs/">
          Read the setup guide <ArrowRight size={15} />
        </a>
        <a
          className="button button-ghost"
          href={releasesUrl}
          target="_blank"
          rel="noreferrer"
        >
          <Github size={16} />
          Release notes
        </a>
      </div>
    </Dialog>
  );
}
export function HomePage() {
  const [getStarted, setGetStarted] = useState(false);
  const [previewSummary, setPreviewSummary] = useState({
    saved: 3,
    pending: 2,
  });
  const openDownload = () => setGetStarted(true);
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header onGetStarted={openDownload} previewSummary={previewSummary} />
      <main id="main">
        <div className="hero-bleed">
          <section className="hero container" aria-labelledby="hero-title">
            <div className="hero-copy">
              <a className="hero-announcement" href="#how-it-works">
                <span>New</span>
                One project memory for Claude Code and Codex
                <ArrowRight size={14} />
              </a>
              <h1 id="hero-title">
                Your AI should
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
            <div className="hero-artwork">
              <img
                src="/images/memory-archive.png"
                alt="Frosted archive holding a highlighted lavender memory card"
                width={1536}
                height={1024}
                fetchPriority="high"
                decoding="async"
              />
            </div>
          </section>
        </div>
        <section
          className="compatibility compatibility-wide"
          aria-label="Integration development status"
        >
          <div className="compatibility-label">
            YOUR TOOLS CHANGE.
            <br />
            <strong>YOUR CONTEXT STAYS.</strong>
          </div>
          <IntegrationCarousel />
          <p>
            Client setup is in preview. <br />
            Real-client verification is ongoing.
          </p>
        </section>
        <section
          className="demo-showcase container"
          aria-labelledby="demo-title"
        >
          <div className="demo-showcase-copy">
            <div className="eyebrow">RIGHT IN YOUR MENU BAR</div>
            <h2 id="demo-title">
              A home for every
              <br />
              <em>important detail.</em>
            </h2>
            <p>
              Review what your agents suggest. Find the decision you need. Keep
              your project knowledge close, without another dashboard to manage.
            </p>
            <ul>
              <li>
                <Check size={16} />A separate memory for each project
              </li>
              <li>
                <Check size={16} />
                Your approval before a memory is shared
              </li>
              <li>
                <Check size={16} />
                Local search, ready when you are
              </li>
            </ul>
            <a className="text-link" href="/docs/">
              See how to get started <ArrowRight size={15} />
            </a>
            <small>
              This interactive preview uses sample data. Your real memories stay
              in the native app.
            </small>
          </div>
          <ProductPreview onSummaryChange={setPreviewSummary} />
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
              <img
                className="shared-memory-artwork"
                src="/images/shared-memory.png"
                alt="Three coding tool tiles connected to a shared archive of memory cards"
                width={1254}
                height={1254}
                loading="lazy"
                decoding="async"
              />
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
            <img
              className="privacy-artwork"
              src="/images/private-memory.png"
              alt=""
              width={1254}
              height={1254}
              loading="lazy"
              decoding="async"
            />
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
        <section className="why-section" aria-labelledby="why-title">
          <div className="container why-inner">
            <div className="why-copy">
              <div className="eyebrow">WHY OPENCONTEXT</div>
              <h2 id="why-title">
                Open source, so your memory <em>stays yours.</em>
              </h2>
              <p>
                Built with Swift and SwiftUI, and small enough to read. No
                account, no subscription, and nothing to self-host: it runs on
                the Mac you already have.
              </p>
              <a
                href={repository}
                className="text-link"
                target="_blank"
                rel="noreferrer"
              >
                Explore the source <ArrowUpRight size={14} />
              </a>
            </div>
            <ul className="why-grid">
              {reasons.map(({ icon: Icon, title, text }) => (
                <li key={title}>
                  <span className="why-icon">
                    <Icon size={17} />
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
          </div>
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
        <ClosingCTA onGetStarted={openDownload} />
      </main>
      <Footer />
      <GetStartedDialog
        open={getStarted}
        onClose={() => setGetStarted(false)}
      />
    </>
  );
}
