import { MemoryMark } from "./brand";
/** Original vector artwork; no reference-site imagery or brand assets. */
export function MemoryAtlas() {
  return (
    <div className="memory-atlas" aria-hidden="true">
      <svg viewBox="0 0 680 620" fill="none">
        <defs>
          <radialGradient id="atlas-glow">
            <stop stopColor="var(--oc-brand-3)" stopOpacity=".19" />
            <stop offset="1" stopColor="var(--oc-brand-3)" stopOpacity="0" />
          </radialGradient>
          <linearGradient
            id="atlas-card"
            x1="150"
            y1="220"
            x2="430"
            y2="440"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="var(--oc-bg-3)" />
            <stop offset="1" stopColor="var(--oc-bg-2)" />
          </linearGradient>
        </defs>
        <circle cx="350" cy="300" r="285" fill="url(#atlas-glow)" />
        <g stroke="var(--oc-brand-3)" strokeOpacity=".13">
          <ellipse
            cx="350"
            cy="300"
            rx="268"
            ry="190"
            transform="rotate(-28 350 300)"
          />
          <ellipse
            cx="350"
            cy="300"
            rx="290"
            ry="220"
            transform="rotate(-28 350 300)"
          />
          <path
            d="M30 460h145l55-55h155l90-90h165M130 540h100l55-55h125l60-60h160"
            strokeDasharray="3 7"
          />
        </g>
        <g
          stroke="var(--oc-brand-3)"
          strokeOpacity=".3"
          fill="url(#atlas-card)"
        >
          <path d="m160 334 160-92 192 111-160 93z" />
          <path d="m160 308 160-92 192 111-160 93z" />
          <path d="m160 282 160-92 192 111-160 93z" />
        </g>
        <g
          stroke="var(--oc-brand-3)"
          strokeWidth="2"
          strokeLinecap="round"
          opacity=".65"
        >
          <path d="m218 281 70 40m-50-53 98 57m-78-69 98 57" />
          <path d="m310 264 18-10 18 10-18 10z" fill="var(--oc-brand-3)" />
        </g>
        <g fill="var(--oc-brand-3)">
          <circle cx="83" cy="332" r="3" />
          <circle cx="502" cy="123" r="3" />
          <circle cx="568" cy="410" r="3" />
          <path d="m173 127 2 7 7 2-7 2-2 7-2-7-7-2 7-2 2-7Zm348 358 2 7 7 2-7 2-2 7-2-7-7-2 7-2 2-7Z" />
        </g>
      </svg>
      <span className="atlas-seal">
        <MemoryMark width="20" height="22" />
        PROJECT KNOWLEDGE
        <br />
        PRESERVED LOCALLY
      </span>
    </div>
  );
}
