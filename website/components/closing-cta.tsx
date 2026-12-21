import { Github } from "lucide-react";
export function ClosingCTA({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <section
      className="closing-cta"
      id="get-started"
      aria-labelledby="closing-title"
    >
      <img
        className="closing-cta-artwork"
        src="/images/cta-background.png"
        alt=""
        aria-hidden="true"
        width={2172}
        height={724}
        loading="lazy"
        decoding="async"
      />
      <div className="closing-cta-copy">
        <h2 id="closing-title">
          Start with one useful memory.{" "}
          <span>Give your next session a little more context.</span>
        </h2>
        <div className="closing-cta-buttons">
          <button className="button button-dark" onClick={onGetStarted}>
            Get OpenContext for Mac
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
        <p className="closing-cta-note">
          Free & open source. Build for macOS 15+.
        </p>
      </div>
    </section>
  );
}
