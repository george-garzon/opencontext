import { Wordmark } from "./brand";
const repo = "https://github.com/george-garzon/opencontext";
const groups = [
  {
    title: "Memory",
    links: [
      ["Search", "/#demo"],
      ["Review & approval", "/docs/#memories"],
      ["Provenance", "/docs/#memories"],
      ["Memory types", "/docs/#memories"],
    ],
  },
  {
    title: "Projects",
    links: [
      ["Authorization", "/docs/#connect"],
      ["Project isolation", "/docs/#privacy"],
      ["Export & deletion", "/docs/#privacy"],
    ],
  },
  {
    title: "Integrations",
    links: [
      ["Claude Code", "/docs/#connect"],
      ["Codex", "/docs/#connect"],
    ],
    planned: "Cursor",
  },
  {
    title: "Tools",
    links: [
      ["Command line", "/docs/#memories"],
      ["MCP bridge", "/docs/#mcp"],
      ["Local search", "/docs/#mcp"],
    ],
  },
  {
    title: "Product",
    links: [
      ["Features", "/#features"],
      ["How it works", "/#how-it-works"],
      ["Documentation", "/docs/"],
      ["Development status", "/docs/#status"],
    ],
  },
  {
    title: "Developers",
    links: [
      ["Overview", "/docs/"],
      ["MCP contract", `${repo}/blob/main/docs/integrations.md`],
      ["Architecture", `${repo}/blob/main/docs/architecture.md`],
      ["GitHub", repo],
    ],
  },
  {
    title: "Resources",
    links: [
      ["Privacy", "/docs/#privacy"],
      ["Security", `${repo}/blob/main/SECURITY.md`],
      ["Threat model", `${repo}/blob/main/docs/threat-model.md`],
      ["Validation", `${repo}/blob/main/docs/validation.md`],
    ],
  },
  {
    title: "Open source",
    links: [
      ["Contributing", `${repo}/blob/main/CONTRIBUTING.md`],
      ["MIT license", `${repo}/blob/main/LICENSE`],
      ["Report an issue", `${repo}/issues`],
    ],
  },
];
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-brand">
          <a href="/" aria-label="OpenContext home">
            <Wordmark />
          </a>
          <p>
            The open-source memory layer for your coding agents. Local to your
            Mac, shared with your permission.
          </p>
          <p className="footer-copyright">© 2026 OpenContext</p>
        </div>
        <nav className="footer-directory" aria-label="Footer navigation">
          {groups.map((group) => (
            <div className="footer-group" key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.links.map(([label, href]) => (
                  <li key={label}>
                    <a
                      href={href}
                      {...(href.startsWith("https:")
                        ? { target: "_blank", rel: "noreferrer" }
                        : {})}
                    >
                      {label}
                    </a>
                  </li>
                ))}
                {group.planned && (
                  <li className="footer-planned">
                    {group.planned}
                    <span>Planned</span>
                  </li>
                )}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}
