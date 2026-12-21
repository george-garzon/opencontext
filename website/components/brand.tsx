import type { SVGProps } from "react";
export function MemoryMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="27"
      height="27"
      viewBox="0 0 64 64"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M28 6H48Q58 6 58 16V32H48V19Q48 16 45 16H28Q24 16 24 20V26H14V20Q14 6 28 6Z" />
      <path d="M16 22H39Q50 22 50 33V37H40V35Q40 32 37 32H19Q16 32 16 35V45Q16 48 19 48H37Q40 48 40 45V43H50V47Q50 58 39 58H16Q6 58 6 48V32Q6 22 16 22Z" />
    </svg>
  );
}
export function Wordmark() {
  return (
    <span className="wordmark">
      <MemoryMark />
      <span>
        OpenContext<span className="wordmark-dot">.</span>
      </span>
    </span>
  );
}
export function AppleMark() {
  return (
    <svg
      width="17"
      height="19"
      viewBox="0 0 20 23"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        d="M13.5 3.7C14.3 2.7 14.9 1.3 14.7 0c-1.2.1-2.7.9-3.6 1.9-.8.9-1.5 2.3-1.3 3.6 1.4.1 2.7-.7 3.7-1.8ZM17.1 12.1c0-2.8 2.3-4.1 2.4-4.2-1.3-1.9-3.3-2.1-4-2.1-1.7-.2-3.3 1-4.2 1-.9 0-2.3-1-3.8-.9-1.9 0-3.7 1.1-4.7 2.8-2 3.4-.5 8.4 1.4 11.2.9 1.4 2 2.8 3.5 2.7 1.4 0 2-1 3.8-1 1.7 0 2.2 1 3.8.9 1.6 0 2.6-1.4 3.5-2.8 1.1-1.5 1.5-3 1.5-3.1-.1 0-3.2-1.2-3.2-4.5Z"
        transform="translate(-1.5 0)"
      />
    </svg>
  );
}
