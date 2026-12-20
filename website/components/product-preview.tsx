"use client";
import { useRef, useState } from "react";
import {
  Check,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  Circle,
  Code2,
  Eye,
  EyeOff,
  Folder,
  GitBranch,
  LockKeyhole,
  Pause,
  Play,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { MemoryMark } from "./brand";
import { Dialog } from "./dialog";

type Memory = {
  id: number;
  project: string;
  title: string;
  type: string;
  source: string;
  status: "approved" | "suggested";
  date: string;
};
const fixtures: Memory[] = [
  {
    id: 1,
    project: "Aero",
    title: "Use semantic tokens for colors and spacing.",
    type: "Convention",
    source: "Claude Code",
    status: "approved",
    date: "Today, 10:42 AM",
  },
  {
    id: 2,
    project: "Aero",
    title: "Keep business logic separate from UI components.",
    type: "Architecture",
    source: "Codex",
    status: "approved",
    date: "Today, 9:16 AM",
  },
  {
    id: 3,
    project: "Aero",
    title: "Use PostgreSQL for the application database.",
    type: "Decision",
    source: "Claude Code",
    status: "approved",
    date: "Yesterday",
  },
  {
    id: 4,
    project: "Aero",
    title: "Prefer composition over component inheritance.",
    type: "Preference",
    source: "Codex",
    status: "suggested",
    date: "Today, 10:48 AM",
  },
  {
    id: 5,
    project: "Aero",
    title: "Keep API responses consistent with the shared schema.",
    type: "Constraint",
    source: "Claude Code",
    status: "suggested",
    date: "Today, 10:50 AM",
  },
  {
    id: 6,
    project: "Beacon",
    title: "Use UTC timestamps throughout the application.",
    type: "Convention",
    source: "Codex",
    status: "approved",
    date: "Today, 8:30 AM",
  },
];
export function ProductPreview() {
  const [memories, setMemories] = useState(fixtures);
  const [project, setProject] = useState("Aero");
  const [tab, setTab] = useState("overview");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [privacy, setPrivacy] = useState(false);
  const [paused, setPaused] = useState(false);
  const [settings, setSettings] = useState(false);
  const [detail, setDetail] = useState<Memory | null>(null);
  const [editing, setEditing] = useState("");
  const [native, setNative] = useState(false);
  const [notice, setNotice] = useState("");
  const [showPanel, setShowPanel] = useState(true);
  const searchRef = useRef<HTMLInputElement>(null);
  const scoped = memories.filter((m) => m.project === project);
  const pending = scoped.filter((m) => m.status === "suggested");
  const approved = scoped.filter((m) => m.status === "approved");
  const visible = scoped.filter(
    (m) =>
      (filter === "all" || m.status === filter) &&
      `${m.title} ${m.source} ${m.type}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  function openMemory(memory: Memory) {
    setDetail(memory);
    setEditing(memory.title);
  }
  function saveMemory() {
    if (!detail || !editing.trim()) return;
    setMemories((ms) =>
      ms.map((m) =>
        m.id === detail.id
          ? { ...m, title: editing.trim(), status: "approved" }
          : m,
      ),
    );
    setNotice(
      detail.status === "suggested"
        ? "Sample memory approved. Your other agents can now retrieve it in this demo."
        : "Sample memory updated.",
    );
    setDetail(null);
  }
  return (
    <div className="product-stage" id="demo">
      <div className="stage-orbit orbit-one" />
      <div className="stage-orbit orbit-two" />
      <div className="floating-note note-top">
        <span className="note-icon">
          <Code2 size={15} />
        </span>
        <div>
          <strong>New chat. Same context.</strong>
          <span>Your decisions come with you.</span>
        </div>
        <Sparkles size={15} />
      </div>
      <div className="mac-screen">
        <div className="mac-menubar">
          <div className="mac-left">
            <span className="mac-dot" />
            <strong>Aero</strong>
            <span>File</span>
            <span>Edit</span>
          </div>
          <div className="mac-right">
            <button
              onClick={() => setShowPanel((v) => !v)}
              aria-label={
                showPanel ? "Hide preview panel" : "Show preview panel"
              }
              className={showPanel ? "active-menu-icon" : ""}
            >
              <MemoryMark width="15" height="17" />
            </button>
            <span className="menu-wifi">
              <i />
              <i />
              <i />
            </span>
            <span className="battery" />
            <span>Fri 10:52</span>
          </div>
        </div>
        <div className="desktop-decoration">
          <span />
          <span />
          <span />
        </div>
        {showPanel ? (
          <div
            className="memory-panel"
            aria-label="Interactive OpenContext preview"
          >
            <div className="panel-arrow" />
            <div className="panel-header">
              <div className="panel-logo">
                <MemoryMark width="23" height="25" />
              </div>
              <div>
                <strong>OpenContext</strong>
                <span>
                  <i className={paused ? "status-dot paused" : "status-dot"} />
                  {paused ? "Capture paused" : "Local memory active"}
                </span>
              </div>
              <div className="panel-actions">
                <button
                  aria-label={
                    privacy
                      ? "Show sample memory previews"
                      : "Hide sample memory previews"
                  }
                  onClick={() => setPrivacy((p) => !p)}
                >
                  <span className="sr-only">Privacy mode</span>
                  {privacy ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
                <button
                  aria-label="Preview settings"
                  onClick={() => setSettings(true)}
                >
                  <Settings2 size={15} />
                </button>
              </div>
            </div>
            <div className="panel-tabs" role="tablist" aria-label="Memory view">
              <button
                role="tab"
                aria-selected={tab === "overview"}
                aria-controls="preview-tab-content"
                onClick={() => {
                  setTab("overview");
                  setQuery("");
                  setFilter("all");
                }}
              >
                Overview
              </button>
              <button
                role="tab"
                aria-selected={tab === "memories"}
                aria-controls="preview-tab-content"
                onClick={() => {
                  setTab("memories");
                  setFilter("all");
                }}
              >
                All memories
              </button>
            </div>
            <div className="project-select">
              <Folder size={14} />
              <label className="sr-only" htmlFor="preview-project">
                Sample project
              </label>
              <select
                id="preview-project"
                value={project}
                onChange={(e) => {
                  setProject(e.target.value);
                  setQuery("");
                }}
              >
                <option value="Aero">
                  {privacy ? "Private project 1" : "Aero"}
                </option>
                <option value="Beacon">
                  {privacy ? "Private project 2" : "Beacon"}
                </option>
              </select>
              <ChevronDown size={12} />
              <span>Project memory</span>
            </div>
            <div
              className="panel-body"
              id="preview-tab-content"
              role="tabpanel"
              tabIndex={0}
            >
              {tab === "overview" ? (
                <>
                  <div className="panel-stats">
                    <div>
                      <strong>{approved.length}</strong>
                      <span>memories</span>
                    </div>
                    <div>
                      <strong>{pending.length}</strong>
                      <span>to review</span>
                    </div>
                    <div>
                      <strong>2</strong>
                      <span>sample agents</span>
                    </div>
                  </div>
                  {pending.length > 0 && (
                    <div className="panel-section">
                      <h3>NEEDS ATTENTION</h3>
                      <button
                        className="review-banner"
                        onClick={() => {
                          setTab("memories");
                          setFilter("suggested");
                          setQuery("");
                        }}
                      >
                        <span className="review-icon">
                          <Sparkles size={15} />
                        </span>
                        <span>
                          <strong>
                            {pending.length} suggested{" "}
                            {pending.length === 1 ? "memory" : "memories"}
                          </strong>
                          <small>A little review goes a long way</small>
                        </span>
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  )}
                  <div className="panel-section">
                    <h3>
                      CONNECTED AGENTS <span>DEMO</span>
                    </h3>
                    <div className="agent-row">
                      <span className="agent-symbol claude-symbol">✳</span>
                      <span>Claude Code</span>
                      <small>
                        <Check size={10} />
                        Sample call
                      </small>
                    </div>
                    <div className="agent-row">
                      <span className="agent-symbol">
                        <Terminal size={17} />
                      </span>
                      <span>Codex</span>
                      <small>
                        <Check size={10} />
                        Sample call
                      </small>
                    </div>
                    <div className="agent-row agent-planned">
                      <span className="agent-symbol">
                        <Code2 size={16} />
                      </span>
                      <span>Cursor</span>
                      <small>Planned</small>
                    </div>
                  </div>
                  <div className="panel-section recent-section">
                    <h3>
                      RECENT MEMORIES{" "}
                      <button
                        aria-label="Search sample memories"
                        onClick={() => {
                          setTab("memories");
                          setFilter("all");
                          setTimeout(() => searchRef.current?.focus(), 0);
                        }}
                      >
                        <Search size={13} />
                      </button>
                    </h3>
                    {approved.slice(0, 2).map((memory) => (
                      <button
                        className="memory-row"
                        key={memory.id}
                        onClick={() => openMemory(memory)}
                      >
                        <span
                          className={`memory-type ${memory.type.toLowerCase()}`}
                        >
                          {memory.type}
                        </span>
                        <strong>
                          {privacy ? "Memory preview hidden" : memory.title}
                        </strong>
                        <span className="memory-origin">
                          {memory.source}
                          <span>·</span>
                          {memory.date.split(",")[0]}
                          <ChevronRight size={11} />
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="preview-search">
                    <Search size={14} />
                    <input
                      ref={searchRef}
                      aria-label="Search sample memories"
                      placeholder="Search your memories…"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                    {query && (
                      <button
                        onClick={() => setQuery("")}
                        aria-label="Clear search"
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>
                  <div className="preview-filters">
                    <button
                      className={filter === "all" ? "selected" : ""}
                      onClick={() => setFilter("all")}
                    >
                      All
                    </button>
                    <button
                      className={filter === "approved" ? "selected" : ""}
                      onClick={() => setFilter("approved")}
                    >
                      Approved
                    </button>
                    <button
                      className={filter === "suggested" ? "selected" : ""}
                      onClick={() => setFilter("suggested")}
                    >
                      To review ({pending.length})
                    </button>
                  </div>
                  <div className="all-memory-list">
                    {visible.map((memory) => (
                      <button
                        className="memory-row"
                        key={memory.id}
                        onClick={() => openMemory(memory)}
                      >
                        <span
                          className={`memory-type ${memory.type.toLowerCase()}`}
                        >
                          {memory.type}
                          {memory.status === "suggested" && (
                            <span className="suggested-badge">To review</span>
                          )}
                        </span>
                        <strong>
                          {privacy ? "Memory preview hidden" : memory.title}
                        </strong>
                        <span className="memory-origin">
                          {memory.source}
                          <span>·</span>
                          {memory.date.split(",")[0]}
                          <ChevronRight size={11} />
                        </span>
                      </button>
                    ))}
                    {visible.length === 0 && (
                      <div className="preview-empty">
                        <Search size={22} />
                        <strong>No matching memories</strong>
                        <span>Try “tokens” or change your project.</span>
                        <button
                          onClick={() => {
                            setQuery("");
                            setFilter("all");
                          }}
                        >
                          Clear filters
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
            <div className="panel-footer">
              <span>
                <ShieldCheck size={12} />
                Local only
              </span>
              <button onClick={() => setPaused((v) => !v)}>
                {paused ? <Play size={10} /> : <Pause size={10} />}{" "}
                {paused ? "Resume capture" : "Pause capture"}
              </button>
            </div>
          </div>
        ) : (
          <button className="reopen-preview" onClick={() => setShowPanel(true)}>
            <MemoryMark />
            <span>Click to open OpenContext</span>
          </button>
        )}
        <div className="screen-caption">
          <span className="screen-caption-dot" /> A home for your project
          knowledge.
        </div>
      </div>
      <div className="floating-note note-bottom">
        <span className="note-check">
          <CheckCheck size={17} />
        </span>
        <div>
          <strong>Saved once. Available across tools.</strong>
          <span>With your permission, always.</span>
        </div>
      </div>
      <div className="preview-caption">
        <span>
          <Circle size={7} fill="currentColor" /> Interactive preview · sample
          data
        </span>
        <button onClick={() => setNative(true)}>
          See the native app <ChevronRight size={11} />
        </button>
      </div>
      <span className="sr-only" role="status">
        {notice}
      </span>
      <Dialog
        open={settings}
        onClose={() => setSettings(false)}
        title="Preview settings"
      >
        <p className="dialog-description">
          Try these controls with sample data. This website never connects to
          your local memory service.
        </p>
        <button
          className="setting-toggle"
          onClick={() => setPrivacy((p) => !p)}
          aria-pressed={privacy}
        >
          <span>
            <EyeOff size={18} />
            <span>
              <strong>Privacy mode</strong>
              <small>Mask names and previews in the demo</small>
            </span>
          </span>
          <i className={privacy ? "switch on" : "switch"} />
        </button>
        <button
          className="setting-toggle"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
        >
          <span>
            <Pause size={18} />
            <span>
              <strong>Pause capture</strong>
              <small>Approved memories remain available</small>
            </span>
          </span>
          <i className={paused ? "switch on" : "switch"} />
        </button>
        <p className="quiet-note">
          <LockKeyhole size={14} />
          Demo changes reset when you reload this page.
        </p>
      </Dialog>
      <Dialog
        open={detail !== null}
        onClose={() => setDetail(null)}
        title={
          detail?.status === "suggested"
            ? "Review a sample memory"
            : "A memory, with context"
        }
      >
        <p className="dialog-description">
          Edit this sample decision or approve a suggestion. Changes affect only
          this browser preview.
        </p>
        <label className="edit-label" htmlFor="memory-content">
          {detail?.type} · {detail?.project}
        </label>
        <textarea
          id="memory-content"
          className="memory-editor"
          value={editing}
          onChange={(e) => setEditing(e.target.value)}
          maxLength={4000}
        />
        <div className="provenance">
          <GitBranch size={16} />
          <div>
            <strong>Proposed by {detail?.source}</strong>
            <span>{detail?.date} · Sample provenance</span>
          </div>
        </div>
        <div className="dialog-buttons">
          <button
            className="button button-ghost"
            onClick={() => {
              setMemories((ms) => ms.filter((m) => m.id !== detail?.id));
              setDetail(null);
              setNotice("Sample memory removed.");
            }}
          >
            Remove sample
          </button>
          <button
            className="button button-dark"
            disabled={!editing.trim()}
            onClick={saveMemory}
          >
            <Check size={15} />
            {detail?.status === "suggested" ? "Approve memory" : "Save changes"}
          </button>
        </div>
      </Dialog>
      <Dialog
        open={native}
        onClose={() => setNative(false)}
        title="The native macOS app"
      >
        <p className="dialog-description">
          An actual SwiftUI/AppKit rendering with clearly labeled fixture data.
          Built for the menu bar on macOS 15+.
        </p>
        {/* Static exported asset; no image service needed. */}
        <img
          className="native-screenshot"
          src="/images/native-preview.png"
          alt="Native OpenContext menu-bar panel showing fixture memories, review queue, and agent setup"
          width="820"
          height="1340"
        />
      </Dialog>
    </div>
  );
}
