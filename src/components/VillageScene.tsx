import type { CSSProperties } from "react";
import type { Ambient, Ornament } from "@/theme/themes";

/**
 * Themeable village, recreated from the concept art in 03-design/ as inline SVG.
 * Colors come from CSS variables in src/theme/tokens.css. Decorative only.
 * All motion uses CSS classes that stop under prefers-reduced-motion.
 */
const STARS: [number, number, number][] = [
  [78, 36, 2.2], [115, 36, 3], [133, 45, 2], [138, 55, 1.6], [123, 66, 2], [116, 93, 3],
  [51, 99, 1.8], [75, 107, 1.4], [85, 111, 2], [139, 103, 1.5], [187, 126, 3.5], [229, 88, 3],
  [255, 51, 3], [329, 38, 1.6], [279, 167, 3.5], [323, 158, 1.8], [408, 167, 3], [427, 90, 4],
  [433, 98, 2.2], [425, 109, 3], [439, 118, 2.4], [469, 86, 2.5], [497, 95, 2], [486, 36, 3],
  [530, 72, 3.6], [627, 40, 2.5], [489, 148, 2.6], [475, 184, 3.4], [575, 137, 2], [68, 162, 2],
  [700, 110, 2], [690, 170, 1.6], [365, 120, 1.4], [600, 200, 1.6],
];

const HOUSES = [
  { x: 52, y: 205, wall: "var(--scene-wall-1)" },
  { x: 187, y: 228, wall: "var(--scene-wall-2)" },
  { x: 322, y: 205, wall: "var(--scene-wall-3)" },
  { x: 457, y: 228, wall: "var(--scene-wall-1)" },
  { x: 592, y: 205, wall: "var(--scene-wall-2)" },
];

/** Ornaments drawn on the roof gable (as in the concept art); others sit by the door. */
const ON_ROOF: Ornament[] = ["heart", "mask", "leaf", "balloons"];

export function VillageScene({
  ornament = "pumpkin",
  ambient = "ghosts",
  className = "",
  creatures = true,
}: {
  ornament?: Ornament;
  ambient?: Ambient;
  className?: string;
  creatures?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 750 330"
      className={className}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
      data-ornament={ornament}
      data-ambient={ambient}
    >
      <defs>
        <radialGradient id="bh-moon-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="var(--scene-moon)" stopOpacity="0.5" />
          <stop offset="1" stopColor="var(--scene-moon)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="750" height="330" fill="var(--scene-sky)" />
      <rect width="750" height="330" fill="black" opacity="0.12" />
      <circle cx="585" cy="78" r="95" fill="url(#bh-moon-glow)" />
      <circle cx="585" cy="78" r="49" fill="var(--scene-moon)" />

      {STARS.map(([cx, cy, r], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={r}
          fill="var(--scene-star)"
          className="bh-twinkle"
          style={{ "--d": `${3.5 + (i % 5)}s`, "--delay": `${(i * 0.37) % 4}s` } as CSSProperties}
        />
      ))}

      <path d="M0 238 L210 152 L420 232 L615 165 L750 228 L750 330 L0 330 Z" fill="var(--scene-hills)" />
      <rect y="290" width="750" height="40" fill="var(--scene-ground)" />

      {HOUSES.map((h, i) => (
        <House key={i} {...h} ornament={ornament} index={i} />
      ))}

      {creatures && <AmbientLayer kind={ambient} />}
    </svg>
  );
}

function House({ x, y, wall, ornament, index }: { x: number; y: number; wall: string; ornament: Ornament; index: number }) {
  const w = 101;
  const h = 82;
  const roof = ON_ROOF.includes(ornament);
  return (
    <g>
      <polygon points={`${x - 15},${y} ${x + w / 2},${y - 60} ${x + w + 15},${y}`} fill="var(--scene-roof)" />
      <rect x={x - 12} y={y - 12} width={w + 24} height="3" fill="var(--scene-trim)" />
      <rect x={x} y={y} width={w} height={h} rx="3" fill={wall} />
      {[x + 12, x + 69].map((wx, j) => (
        <rect
          key={j}
          x={wx}
          y={y + 19}
          width="20"
          height="20"
          rx="2"
          fill="var(--scene-window)"
          className="bh-flicker"
          style={{ "--delay": `${index * 1.3 + j * 0.7}s` } as CSSProperties}
        />
      ))}
      <rect x={x + 40} y={y + 45} width="22" height={h - 45} rx="4" fill="var(--scene-door)" />
      {roof ? <OrnamentAt kind={ornament} x={x + w / 2} y={y - 22} /> : <OrnamentAt kind={ornament} x={x + 82} y={y + h + 5} />}
    </g>
  );
}

function OrnamentAt({ kind, x, y }: { kind: Ornament; x: number; y: number }) {
  switch (kind) {
    case "pumpkin":
      return (
        <g transform={`translate(${x - 18} ${y - 18})`}>
          <ellipse cx="11" cy="14" rx="11" ry="10" fill="var(--scene-ornament)" />
          <ellipse cx="25" cy="14" rx="11" ry="10" fill="var(--scene-ornament)" />
          <ellipse cx="18" cy="14" rx="11" ry="11" fill="var(--scene-ornament-2)" />
          <rect x="16.5" y="0" width="3" height="5" rx="1" fill="#6aa86a" />
          <polygon points="11,12 14,8 17,12" fill="#1a1030" />
          <polygon points="19,12 22,8 25,12" fill="#1a1030" />
          <path d="M11 16 Q18 23 25 16 Z" fill="#1a1030" />
        </g>
      );
    case "gift":
      return (
        <g transform={`translate(${x - 9} ${y - 18})`}>
          <rect width="18" height="16" rx="2" fill="var(--scene-ornament)" />
          <rect x="7.5" width="3" height="16" fill="var(--scene-ornament-2)" />
          <rect y="6" width="18" height="3" fill="var(--scene-ornament-2)" />
        </g>
      );
    case "egg":
      return (
        <g transform={`translate(${x} ${y - 9})`}>
          <ellipse rx="9" ry="12" fill="var(--scene-ornament)" />
          <path d="M-8 -2 Q-4 -6 0 -2 Q4 2 8 -2" stroke="#fff" strokeWidth="2" fill="none" />
          <path d="M-8 5 Q-4 1 0 5 Q4 9 8 5" stroke="var(--scene-ornament-2)" strokeWidth="2" fill="none" />
        </g>
      );
    case "lantern":
      return (
        <g transform={`translate(${x} ${y - 10})`}>
          <circle r="11" fill="var(--scene-ornament)" className="bh-flicker" />
          <rect x="-4" y="-14" width="8" height="4" rx="1" fill="#17142b" />
        </g>
      );
    case "heart":
      return (
        <path
          transform={`translate(${x - 11} ${y - 10})`}
          d="M11 20 C-4 10 1 -2 11 5 C21 -2 26 10 11 20 Z"
          fill="var(--scene-ornament)"
        />
      );
    case "mask":
      return (
        <g transform={`translate(${x} ${y})`}>
          <ellipse rx="19" ry="9" fill="var(--scene-ornament)" />
          <ellipse cx="-7" rx="5" ry="4" fill="var(--scene-ornament-2)" />
          <ellipse cx="7" rx="5" ry="4" fill="var(--scene-ornament-2)" />
        </g>
      );
    case "leaf":
      return (
        <g transform={`translate(${x} ${y})`}>
          <ellipse rx="7" ry="12" fill="var(--scene-ornament)" />
          <rect x="-0.8" y="-11" width="1.6" height="24" fill="var(--scene-ornament-2)" />
        </g>
      );
    case "balloons":
      return (
        <g transform={`translate(${x} ${y - 4})`}>
          <path d="M-9 4 L0 18 M0 4 L0 18 M9 4 L0 18" stroke="#2f263b" strokeWidth="1.2" />
          <ellipse cx="-9" cy="-3" rx="7" ry="9" fill="var(--scene-ornament)" />
          <ellipse cx="9" cy="-3" rx="7" ry="9" fill="var(--scene-ornament-2)" />
          <ellipse cx="0" cy="-5" rx="7" ry="9" fill="#ffd264" />
        </g>
      );
  }
}

/** Seasonal ambient motion. Every element uses a class disabled by reduced motion. */
function AmbientLayer({ kind }: { kind: Ambient }) {
  if (kind === "ghosts") {
    return (
      <>
        <g className="bh-fly">
          <Bat x={40} y={150} />
          <Bat x={70} y={132} scale={0.7} />
        </g>
        <g className="bh-float" style={{ transformOrigin: "690px 250px" }}>
          <Ghost x={672} y={232} />
        </g>
      </>
    );
  }
  const particles = Array.from({ length: 14 }, (_, i) => ({
    x: 30 + ((i * 53) % 700),
    y: 20 + ((i * 37) % 160),
    delay: (i * 0.6) % 7,
    dur: 7 + (i % 5),
  }));
  return (
    <g data-testid="ambient">
      {particles.map((p, i) => (
        <g
          key={i}
          className={kind === "fireflies" || kind === "balloons" ? "bh-rise" : "bh-fall"}
          style={{ "--delay": `${p.delay}s`, "--d": `${p.dur}s` } as CSSProperties}
        >
          <Particle kind={kind} x={p.x} y={p.y} i={i} />
        </g>
      ))}
    </g>
  );
}

function Particle({ kind, x, y, i }: { kind: Ambient; x: number; y: number; i: number }) {
  switch (kind) {
    case "snow":
      return <circle cx={x} cy={y} r={2 + (i % 3)} fill="var(--scene-particle)" opacity="0.9" />;
    case "hearts":
      return <path transform={`translate(${x} ${y}) scale(0.5)`} d="M11 20 C-4 10 1 -2 11 5 C21 -2 26 10 11 20 Z" fill="var(--scene-particle)" />;
    case "leaves":
      return <ellipse cx={x} cy={y} rx="3" ry="6" fill="var(--scene-particle)" transform={`rotate(${i * 40} ${x} ${y})`} />;
    case "confetti":
      return <rect x={x} y={y} width="5" height="9" fill={i % 2 ? "var(--scene-particle)" : "var(--bh-accent)"} transform={`rotate(${i * 35} ${x} ${y})`} />;
    case "butterflies":
      return (
        <g transform={`translate(${x} ${y})`} fill="var(--scene-particle)">
          <ellipse cx="-3" rx="3.5" ry="5" />
          <ellipse cx="3" rx="3.5" ry="5" />
        </g>
      );
    case "fireflies":
      return <circle cx={x} cy={y + 120} r="2.5" fill="var(--scene-particle)" />;
    case "balloons":
      return <ellipse cx={x} cy={y + 120} rx="5" ry="7" fill={i % 2 ? "var(--scene-ornament)" : "var(--scene-ornament-2)"} />;
    default:
      return null;
  }
}

function Bat({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M0 6 Q6 -2 12 4 Q14 0 16 4 Q18 0 20 4 Q26 -2 32 6 Q24 4 22 10 Q18 7 16 12 Q14 7 10 10 Q8 4 0 6 Z"
      fill="#120d22"
    />
  );
}

function Ghost({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 40 L0 16 Q0 0 18 0 Q36 0 36 16 L36 40 L30 34 L24 40 L18 34 L12 40 L6 34 Z" fill="#f5f0ff" opacity="0.92" />
      <ellipse cx="12" cy="16" rx="3" ry="4" fill="#1a1030" />
      <ellipse cx="24" cy="16" rx="3" ry="4" fill="#1a1030" />
      <ellipse cx="18" cy="26" rx="4" ry="3" fill="#1a1030" />
    </g>
  );
}
