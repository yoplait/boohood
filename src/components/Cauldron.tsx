import type { CSSProperties } from "react";

/** Loading state: a bubbling cauldron with a visible text label. */
export function Cauldron({ label = "Brewing…" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center gap-3 py-10 text-muted">
      <svg viewBox="0 0 80 70" className="h-20 w-20" aria-hidden="true">
        {[0, 0.5, 1].map((d, i) => (
          <circle
            key={i}
            cx={30 + i * 10}
            cy="22"
            r="4"
            fill="var(--bh-magic)"
            className="bh-bubble"
            style={{ "--delay": `${d}s` } as CSSProperties}
          />
        ))}
        <ellipse cx="40" cy="28" rx="28" ry="6" fill="var(--bh-magic)" opacity="0.7" />
        <path d="M12 28 Q10 60 40 62 Q70 60 68 28 Z" fill="#17142b" stroke="#3a2b58" strokeWidth="2" />
        <rect x="16" y="60" width="6" height="8" rx="2" fill="#17142b" />
        <rect x="58" y="60" width="6" height="8" rx="2" fill="#17142b" />
      </svg>
      <span className="text-sm font-semibold">{label}</span>
    </div>
  );
}
