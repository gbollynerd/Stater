import * as React from "react";

type P = React.SVGProps<SVGSVGElement>;
const base = (props: P) => ({
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  ...props,
});

/** The Stater coin — a nod to Matthew 17:27 (the coin in the fish's mouth). */
export function CoinMark({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
      <circle cx="24" cy="24" r="21" fill="#0ba071" />
      <circle cx="24" cy="24" r="21" stroke="#0a6549" strokeWidth="2" />
      <circle cx="24" cy="24" r="15.5" stroke="#e3ac2f" strokeWidth="2" />
      <path
        d="M24 13.5c-3.3 0-5.4 1.8-5.4 4.4 0 5.6 9.9 3.6 9.9 8.1 0 2-1.9 3-4.5 3-2.3 0-4.2-.9-5.4-2"
        stroke="#f4d98a"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M24 11v26" stroke="#f4d98a" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function IconHome(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
    </svg>
  );
}
export function IconWallet(p: P) {
  return (
    <svg {...base(p)}>
      <rect x="3" y="6" width="18" height="13" rx="3" />
      <path d="M3 10h18" />
      <circle cx="17" cy="14" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}
export function IconGive(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M12 21s-7-4.5-9.2-9C1.3 9 2.7 5.5 6 5.5c2 0 3.2 1.3 4 2.6.8-1.3 2-2.6 4-2.6 3.3 0 4.7 3.5 3.2 6.5C19 16.5 12 21 12 21z" />
    </svg>
  );
}
export function IconProjects(p: P) {
  return (
    <svg {...base(p)}>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M7 9h10M7 13h6" />
    </svg>
  );
}
export function IconHistory(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 4v4h4" />
      <path d="M12 8v4l3 2" />
    </svg>
  );
}
export function IconQR(p: P) {
  return (
    <svg {...base(p)}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <path d="M14 14h3v3M21 14v7h-7M17 21h.01" />
    </svg>
  );
}
export function IconPayout(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M12 3v12" />
      <path d="M8 11l4 4 4-4" />
      <path d="M4 21h16" />
    </svg>
  );
}
export function IconPlus(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
export function IconArrowUp(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </svg>
  );
}
export function IconArrowDown(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M12 5v14M6 13l6 6 6-6" />
    </svg>
  );
}
export function IconChurch(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M12 3v4M10 5h4" />
      <path d="M12 7 5 11v10h14V11l-7-4z" />
      <path d="M10 21v-4a2 2 0 0 1 4 0v4" />
    </svg>
  );
}
export function IconLogout(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M15 12H3M8 7l-5 5 5 5" />
      <path d="M13 4h6a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-6" />
    </svg>
  );
}
