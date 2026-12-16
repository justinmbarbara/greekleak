// One small, consistent icon set: 20px grid, 1.75 stroke, round joins.
// Decorative by default (aria-hidden); the surrounding control carries the label.
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 18, children, ...rest }: P) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

/** Up arrow; `filled` shows the voted state. */
export function ArrowUp({ filled = false, ...p }: P & { filled?: boolean }) {
  return (
    <Svg {...p}>
      <path d="M10 3.5 16 10.25h-3.6v6.25H7.6v-6.25H4Z" fill={filled ? "currentColor" : "none"} />
    </Svg>
  );
}
export function ArrowDown({ filled = false, ...p }: P & { filled?: boolean }) {
  return (
    <Svg {...p}>
      <path d="M10 16.5 4 9.75h3.6V3.5h4.8v6.25H16Z" fill={filled ? "currentColor" : "none"} />
    </Svg>
  );
}
export function CommentIcon(p: P) {
  return (
    <Svg {...p}>
      <path d="M4 4.5h12a1 1 0 0 1 1 1v7.5a1 1 0 0 1-1 1H9l-3.5 3v-3H4a1 1 0 0 1-1-1V5.5a1 1 0 0 1 1-1Z" />
    </Svg>
  );
}
export function ShareIcon(p: P) {
  return (
    <Svg {...p}>
      <path d="M10 12.5V3M6.5 6.5 10 3l3.5 3.5M5 10v5.5a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V10" />
    </Svg>
  );
}
export function FlagIcon(p: P) {
  return (
    <Svg {...p}>
      <path d="M5 17V3.5M5 4h9l-1.75 3.25L14 10.5H5" />
    </Svg>
  );
}
export function SearchIcon(p: P) {
  return (
    <Svg {...p}>
      <circle cx="8.75" cy="8.75" r="5.25" />
      <path d="m12.75 12.75 4 4" />
    </Svg>
  );
}
export function PlusIcon(p: P) {
  return (
    <Svg {...p}>
      <path d="M10 4.5v11M4.5 10h11" />
    </Svg>
  );
}
export function MoreIcon(p: P) {
  return (
    <Svg {...p}>
      <circle cx="5" cy="10" r="0.9" fill="currentColor" />
      <circle cx="10" cy="10" r="0.9" fill="currentColor" />
      <circle cx="15" cy="10" r="0.9" fill="currentColor" />
    </Svg>
  );
}
export function SunIcon(p: P) {
  return (
    <Svg {...p}>
      <circle cx="10" cy="10" r="3.25" />
      <path d="M10 2.5v1.5M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1.05 1.05M14.25 14.25l1.05 1.05M4.7 15.3l1.05-1.05M14.25 5.75l1.05-1.05" />
    </Svg>
  );
}
export function MoonIcon(p: P) {
  return (
    <Svg {...p}>
      <path d="M16 12.2A6.5 6.5 0 0 1 7.8 4a6.5 6.5 0 1 0 8.2 8.2Z" />
    </Svg>
  );
}
export function ChevronLeft(p: P) {
  return (
    <Svg {...p}>
      <path d="M12 4.5 6.5 10l5.5 5.5" />
    </Svg>
  );
}
export function ChevronRight(p: P) {
  return (
    <Svg {...p}>
      <path d="M8 4.5 13.5 10 8 15.5" />
    </Svg>
  );
}
export function LockIcon(p: P) {
  return (
    <Svg {...p}>
      <rect x="4.5" y="9" width="11" height="8" rx="1.5" />
      <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
    </Svg>
  );
}
export function LinkIcon(p: P) {
  return (
    <Svg {...p}>
      <path d="M8.5 11.5a3 3 0 0 0 4.25 0l2.5-2.5a3 3 0 0 0-4.25-4.25l-.75.75M11.5 8.5a3 3 0 0 0-4.25 0l-2.5 2.5a3 3 0 0 0 4.25 4.25l.75-.75" />
    </Svg>
  );
}
