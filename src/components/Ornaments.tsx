import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

/** Tường vân — auspicious woodcut cloud, flat inks with an ink outline. */
export function Cloud({ fill = "#C88A1E", accent = "#2A6952", ...p }: P & { fill?: string; accent?: string }) {
  return (
    <svg viewBox="0 0 120 60" aria-hidden="true" {...p}>
      <path
        d="M14 46c-8 0-10-10-3-13 0-9 11-13 17-7 3-11 19-14 25-4 6-9 22-7 23 5 9-2 15 6 11 12 8 1 9 9 2 9H14z"
        fill={fill}
        stroke="#261816"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M34 44c-2-7 7-10 9-4 1 3-3 4-4 2M60 42c-1-6 8-8 9-2 0 3-4 3-4 1M84 46c0-4 6-5 6-1"
        fill="none"
        stroke={accent}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M22 54h-14M108 54H96" stroke="#261816" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Five-petal blossom: hoa mai (gold) or hoa đào (pink). */
export function Blossom({ petal = "#FFC673", center = "#A8281D", ...p }: P & { petal?: string; center?: string }) {
  const petals = [0, 72, 144, 216, 288];
  return (
    <svg viewBox="-12 -12 24 24" aria-hidden="true" {...p}>
      {petals.map((r) => (
        <ellipse
          key={r}
          cx="0"
          cy="-5.6"
          rx="3.9"
          ry="5.4"
          transform={`rotate(${r})`}
          fill={petal}
          stroke="#261816"
          strokeWidth="0.8"
        />
      ))}
      <circle r="2.4" fill={center} stroke="#261816" strokeWidth="0.6" />
      {petals.map((r) => (
        <circle key={`s${r}`} cx="0" cy="-3.6" r="0.55" fill="#261816" transform={`rotate(${r + 36})`} />
      ))}
    </svg>
  );
}

/** Square triện seal, carved style, reading "Tết". */
export function SealTet(p: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...p}>
      <rect x="2" y="2" width="44" height="44" rx="5" fill="#A8281D" />
      <rect x="6" y="6" width="36" height="36" rx="2.5" fill="none" stroke="#FBF7EE" strokeWidth="1.6" />
      <text
        x="24"
        y="31"
        textAnchor="middle"
        fontFamily="var(--font-cormorant), serif"
        fontWeight="700"
        fontSize="17"
        fill="#FBF7EE"
      >
        Tết
      </text>
    </svg>
  );
}

/** Thin divider with a lozenge, woodcut style. */
export function Divider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-12 bg-current opacity-50" />
      <svg viewBox="0 0 20 20" className="size-3.5">
        <path d="M10 1l4 9-4 9-4-9z" fill="currentColor" />
      </svg>
      <span className="h-px w-12 bg-current opacity-50" />
    </div>
  );
}

// Small line icons (stroke = currentColor)
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const Icon = {
  search: (p: P) => (
    <svg viewBox="0 0 24 24" {...base} aria-hidden="true" {...p}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </svg>
  ),
  shuffle: (p: P) => (
    <svg viewBox="0 0 24 24" {...base} aria-hidden="true" {...p}>
      <path d="M3 7h3c5 0 7 10 12 10h3M3 17h3c2 0 3.4-1.6 4.6-3.6M14 9.6C15 8 16.2 7 18 7h3M18 4l3 3-3 3M18 14l3 3-3 3" />
    </svg>
  ),
  left: (p: P) => (
    <svg viewBox="0 0 24 24" {...base} aria-hidden="true" {...p}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  ),
  right: (p: P) => (
    <svg viewBox="0 0 24 24" {...base} aria-hidden="true" {...p}>
      <path d="M9 5l7 7-7 7" />
    </svg>
  ),
  link: (p: P) => (
    <svg viewBox="0 0 24 24" {...base} aria-hidden="true" {...p}>
      <path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" />
    </svg>
  ),
  check: (p: P) => (
    <svg viewBox="0 0 24 24" {...base} aria-hidden="true" {...p}>
      <path d="M5 12.5l4.5 4.5L19 7" />
    </svg>
  ),
  sparkle: (p: P) => (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...p}>
      <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor" />
    </svg>
  ),
  work: (p: P) => (
    <svg viewBox="0 0 24 24" {...base} aria-hidden="true" {...p}>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18" />
    </svg>
  ),
  heart: (p: P) => (
    <svg viewBox="0 0 24 24" {...base} aria-hidden="true" {...p}>
      <path d="M12 20s-7-4.4-8.6-9A4.6 4.6 0 0112 7a4.6 4.6 0 018.6 4c-1.6 4.6-8.6 9-8.6 9z" />
    </svg>
  ),
  coin: (p: P) => (
    <svg viewBox="0 0 24 24" {...base} aria-hidden="true" {...p}>
      <circle cx="12" cy="12" r="9" />
      <rect x="9" y="9" width="6" height="6" />
    </svg>
  ),
  leaf: (p: P) => (
    <svg viewBox="0 0 24 24" {...base} aria-hidden="true" {...p}>
      <path d="M5 19C5 10 10 5 20 4c0 9-5 15-13 15M5 19l7-7" />
    </svg>
  ),
  mind: (p: P) => (
    <svg viewBox="0 0 24 24" {...base} aria-hidden="true" {...p}>
      <circle cx="12" cy="5" r="2" />
      <path d="M4 20c2-1 4-1.6 8-1.6S18 19 20 20M7 15l5-4 5 4M12 11V8" />
    </svg>
  ),
  scroll: (p: P) => (
    <svg viewBox="0 0 24 24" {...base} aria-hidden="true" {...p}>
      <path d="M6 4h11a2 2 0 012 2v12a2 2 0 01-2 2H8M6 4a2 2 0 00-2 2v1h4V6a2 2 0 00-2-2zM8 20a2 2 0 01-2-2V7M11 9h5M11 13h5" />
    </svg>
  ),
};
