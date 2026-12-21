import type { SVGProps } from "react";
// Mask mark, traced from the brand artwork. viewBox is 100 x 39.3.
const maskPath =
  "M 83.8 0.5 C 83.2 0.7 81.7 1.3 81.4 1.6 C 81.1 1.9 78.5 3.5 77.5 4 C 75.9 4.8 74.2 5.4 70.9 6.5 C 64.7 8.6 61.7 10.1 56.6 13.7 C 53 16.2 52.4 16.7 51.6 17.1 C 50.3 17.8 48.7 18 47.3 17.6 C 46 17.3 43.4 16 40.5 14.2 C 35.6 11.1 33.2 8.9 31.3 6 C 30.5 4.7 30 4.3 29.3 3.8 C 28.3 3.1 27.4 2.9 26.1 2.9 C 24.4 2.9 23.5 3.2 21 4.7 C 18.1 6.4 16.7 7 13.2 8.1 C 9 9.4 8.5 9.6 6.7 10.4 C 1.9 12.6 0 15.5 0.5 19.7 C 0.8 21.9 1.5 23.3 3.9 27.1 C 5.9 30 6.5 31.2 7.4 33.5 C 8.3 35.7 8.9 36.6 10 37.4 C 12.1 39 14.6 39.3 19.3 38.5 C 26.5 37.3 32.8 35.1 38.2 31.8 C 38.8 31.5 39.5 31.1 39.7 30.9 C 39.9 30.8 40.8 30.2 41.9 29.5 C 46 26.6 46.7 26.2 48 26 C 50.1 25.7 51.1 26.3 60.5 33.7 C 65.9 37.9 67.9 38.8 71.4 38.7 C 73.3 38.6 74.3 38.4 77 37.4 C 79.3 36.5 81.9 35.6 84 34.9 C 92.2 32 95.6 30.4 97.7 28.4 C 99.4 26.6 100 24.6 99.5 22 C 99.2 19.8 98.3 18.1 95.7 14.2 C 93.4 10.7 92.7 9.3 91.4 5.6 C 90.7 3.3 90.4 2.9 89.6 2 C 88.1 0.6 85.9 0 83.8 0.5 M 73.2 14.5 C 68.7 15 63.1 17 58.8 19.5 C 56.3 21 54.7 22.2 54.8 22.5 C 55 23.4 65.8 27.3 71.2 28.5 C 79 30.3 86 26.3 85.2 20.6 C 85 18.6 83.3 16.5 81.4 15.6 C 79.2 14.7 78.3 14.5 75.6 14.5 C 74.5 14.4 73.4 14.4 73.2 14.5 M 24.2 15.9 C 20.6 16.6 17.3 18.3 15.3 20.3 C 12.8 23 12.6 25.8 15 28 C 19.1 31.9 29 30.6 38.4 24.9 C 40.7 23.5 42.3 22.4 42.3 22.1 C 42.3 21.9 41.6 21.4 40 20.4 C 36.5 18.2 32.8 16.6 30.1 16 C 28.4 15.6 25.8 15.6 24.2 15.9";
const maskRatio = 39.3 / 100;
/** The OpenContext mask. A width/height pair sizes an icon slot; the mask is
 * drawn wider than the slot, so it carries the same visual weight as a square icon. */
export function MemoryMark({
  width = 27,
  height,
  ...props
}: SVGProps<SVGSVGElement>) {
  const slot = Math.max(Number(width), Number(height ?? width));
  const maskWidth = Math.round(slot * 1.45);
  return (
    <svg
      width={maskWidth}
      height={Math.round(maskWidth * maskRatio)}
      viewBox="0 0 100 39.3"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path fillRule="evenodd" d={maskPath} />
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
