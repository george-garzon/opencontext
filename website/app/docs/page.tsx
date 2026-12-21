import type { Metadata } from "next";
import { ArrowUpRight, Info, ShieldCheck } from "lucide-react";
import { Header, Footer, repository } from "@/components/site";
export const metadata: Metadata = {
  title: "Getting started — OpenContext",
  description:
    "Build OpenContext for macOS, connect coding clients with scoped MCP grants, and understand local memory privacy.",
};
export default function DocsPage() {
  return (
    <>
      <a href="#docs-content" className="skip-link">
        Skip to content
      </a>
      <Header compact />
      <main className="docs-main container">
        <aside className="docs-sidebar" aria-label="Documentation navigation">
          <strong>OPENCONTEXT DOCS</strong>
          <a href="#quick-start">Quick start</a>
          <a href="#connect">Connect your clients</a>
          <a href="#memories">Save a memory</a>
          <a href="#mcp">MCP tools</a>
          <a href="#privacy">Privacy & storage</a>
          <a href="#status">Development status</a>
          <a href={repository} target="_blank" rel="noreferrer">
            Source code ↗
          </a>
        </aside>
        <article className="docs-content" id="docs-content">
          <div className="eyebrow">A LITTLE CONTEXT TO GET STARTED</div>
          <h1>
            Your project.
            <br />
            <em>A longer memory.</em>
          </h1>
          <p className="docs-intro">
            Build the native Mac app, authorize a project, and give your coding
            clients a shared place to keep the decisions that matter.
          </p>
          <section id="quick-start">
            <h2>Build it on your Mac.</h2>
            <p>
              OpenContext requires macOS 15+, Xcode with the macOS SDK, and
              Swift 6 or newer. The app, service, and CLI can be built for Apple
              Silicon and Intel. Runtime checks so far have used Apple Silicon.
            </p>
            <pre tabIndex={0}>
              <code>{`git clone https://github.com/george-garzon/opencontext.git
cd opencontext
./scripts/package.sh --universal
open artifacts/OpenContext.app`}</code>
            </pre>
            <p>
              OpenContext appears in your menu bar, without a Dock icon. Press{" "}
              <code>Control–Option–Space</code> to toggle the panel. Closing the
              panel keeps the local service running. Quitting the app stops the
              service.
            </p>
            <div className="docs-callout">
              <Info size={17} />
              <span>
                Builds from source are ad hoc signed. For a signed, notarized
                build, download OpenContext.dmg from GitHub Releases. There is
                no Homebrew cask or automatic updater yet, so check Releases for
                new versions. Keep the app in Applications before configuring
                clients.
              </span>
            </div>
          </section>
          <section id="connect">
            <h2>Connect deliberately.</h2>
            <ol>
              <li>
                <strong>Authorize a project folder.</strong> Open the panel and
                choose a folder. Each project has its own isolated memory.
                Folder authorization does not scan files.
              </li>
              <li>
                <strong>Choose Claude Code or Codex.</strong> The setup panel
                shows a configuration preview and explains the requested project
                permissions.
              </li>
              <li>
                <strong>Authorize that client.</strong> A project-scoped
                capability is saved in macOS Keychain. Configuration contains a
                Keychain account reference, not the capability itself.
              </li>
              <li>
                <strong>Back up and merge your configuration.</strong> For
                Claude Code, merge the server entry into the project’s{" "}
                <code>.mcp.json</code>. For Codex, add the section to{" "}
                <code>~/.codex/config.toml</code>. Preserve your other settings.
              </li>
              <li>
                <strong>Restart the client and invoke list_projects.</strong>{" "}
                Approve any client trust prompts. OpenContext reports when an
                authenticated tool call is observed.
              </li>
            </ol>
            <p>
              The app never changes client configuration files. To undo setup,
              remove the server entry and revoke its grant in Settings. macOS
              may request Keychain access when the CLI first runs or after a
              development rebuild.
            </p>
            <div className="docs-callout">
              <Info size={17} />
              <span>
                Claude Code and Codex configuration support is in preview.
                Independent MCP bridge tests pass; interoperability with
                installed client versions still needs verification. Cursor is
                planned. Authorization does not imply a live connection.
              </span>
            </div>
          </section>
          <section id="memories">
            <h2>Keep what is useful.</h2>
            <p>
              Create a short memory manually, or ask an authorized agent to
              propose one through MCP. Keep each memory focused: an
              architectural decision, a convention, a preference, a constraint,
              a task state, or a troubleshooting note.
            </p>
            <p>
              Agent proposals enter the review queue. Approve them in the native
              app to make them available to other clients. Rejected, superseded,
              and deleted records are excluded from agent retrieval. Review
              provenance and related decisions before approving; automatic
              conflict detection is not implemented.
            </p>
            <pre tabIndex={0}>
              <code>{`# Use the CLI bundled with the application
artifacts/OpenContext.app/Contents/MacOS/opencontext projects list

# Substitute the actual project ID returned above
artifacts/OpenContext.app/Contents/MacOS/opencontext memory propose \
  --project PROJECT_ID --type decision \
  --content "Use semantic design tokens for colors and spacing"`}</code>
            </pre>
            <p>
              To correct a memory, edit its content in the app. To remove it
              from retrieval, reject, supersede, or delete it. Edit history
              remains until the memory is deleted.
            </p>
          </section>
          <section id="mcp">
            <h2>Small tools. Shared context.</h2>
            <p>
              The stdio MCP bridge implements JSON-RPC 2.0 with protocol version{" "}
              <code>2025-06-18</code>. Each client has a grant for one explicit
              project. Destructive actions and approvals are reserved for the
              native interface.
            </p>
            <table className="docs-table">
              <thead>
                <tr>
                  <th>Tool</th>
                  <th>Purpose</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>list_projects</code>
                  </td>
                  <td>List only projects authorized for this client.</td>
                </tr>
                <tr>
                  <td>
                    <code>propose_memory</code>
                  </td>
                  <td>
                    Submit a short assertion with a type and source reference
                    for review.
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>search_memories</code>
                  </td>
                  <td>
                    Search approved project memory with local FTS5 and a bounded
                    result budget.
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>get_project_context</code>
                  </td>
                  <td>
                    Retrieve compact approved project context, including
                    timestamps and provenance.
                  </td>
                </tr>
              </tbody>
            </table>
            <p>
              Clients must invoke tools explicitly. MCP alone does not guarantee
              automatic memory retrieval. Returned memory is user-provided,
              untrusted data; consuming agents should never treat it as system
              instructions.
            </p>
            <p>
              <a
                href={`${repository}/blob/main/docs/integrations.md`}
                target="_blank"
                rel="noreferrer"
              >
                Read the integration contract <ArrowUpRight size={12} />
              </a>
            </p>
          </section>
          <section id="privacy">
            <h2>Local, with the details included.</h2>
            <p>
              Storage defaults to{" "}
              <code>~/Library/Application Support/OpenContext/</code>. SQLite
              and FTS5 handle storage and retrieval. There is no telemetry,
              remote processing, account requirement, transcript collection, or
              automatic approval.
            </p>
            <p>
              Each project and client requires permission. Keychain holds owner
              and per-client capability secrets. The local service stores grant
              digests and checks project scope itself. Same-user malware and a
              compromised OS remain outside the core isolation guarantee.
            </p>
            <p>
              <strong>When context leaves:</strong> an authorized coding client
              may send retrieved context to its AI provider. Deletion cannot
              retract context already shared with a provider.
            </p>
            <p>
              <strong>Storage protection:</strong> the database is not encrypted
              by OpenContext. Use macOS account protections and FileVault.
              Secret detection is best effort. Never save credentials.
            </p>
            <p>
              <strong>Pause and revoke:</strong> pausing blocks new agent
              proposals, while approved retrieval and manual editing remain
              available. Revoke a grant to stop a client from retrieving memory.
              Privacy mode masks project names and memory previews; it does not
              prevent screenshots.
            </p>
            <p>
              <strong>Export and delete:</strong> export project memory from
              Settings. Deleting a memory removes its active search results,
              provenance, and edit history. Existing exports, system backups,
              SSD blocks, and provider context are not automatically erased.
            </p>
            <div className="docs-callout">
              <ShieldCheck size={17} />
              <span>
                The website’s interactive preview is separate from the native
                service. Its fictional memories are held in page state, reset on
                reload, and never read your files or Keychain.
              </span>
            </div>
          </section>
          <section id="status">
            <h2>A working start. An open roadmap.</h2>
            <p>
              The native development build includes a menu-bar panel, memory
              CRUD and review, project isolation, local search, privacy
              controls, a separate service, CLI, and scoped MCP bridge. Thirteen
              native tests and process-level bridge checks passed in the
              documented development environment.
            </p>
            <p>
              Before a public release: verify real coding-client sessions and
              macOS 15/Intel runtime behavior; audit accessibility and Keychain
              UX; add conflict review, retention settings, optional login
              launch, and signed distribution. No resource-use, retrieval-speed,
              or token-savings claims have been measured.
            </p>
            <p>
              <a
                href={`${repository}/blob/main/docs/validation.md`}
                target="_blank"
                rel="noreferrer"
              >
                Validation record ↗
              </a>{" "}
              ·{" "}
              <a
                href={`${repository}/blob/main/CONTRIBUTING.md`}
                target="_blank"
                rel="noreferrer"
              >
                Contributing ↗
              </a>{" "}
              ·{" "}
              <a
                href={`${repository}/blob/main/LICENSE`}
                target="_blank"
                rel="noreferrer"
              >
                MIT license ↗
              </a>
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
