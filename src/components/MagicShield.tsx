import {
  SAFETY_DISCLAIMER,
  type WarningLevel,
  type WarningResult,
} from "@/features/allergens/warnings";
import Link from "next/link";

/**
 * Allergen status as a protective spell. Meaning is carried by the text title
 * and the icon shape (not color alone), and remains static under reduced motion.
 */
const VARIANTS: Record<
  WarningLevel,
  { spell: string; icon: IconKind; tone: string; border: string }
> = {
  CONFLICT: {
    spell: "Curse detected",
    icon: "alert",
    tone: "text-danger",
    border: "border-danger",
  },
  CAUTION: {
    spell: "Fog over the shield",
    icon: "question",
    tone: "text-caution",
    border: "border-caution",
  },
  NO_DECLARED_CONFLICT: {
    spell: "Ward holds",
    icon: "shield",
    tone: "text-magic",
    border: "border-magic",
  },
  NO_PROFILE: {
    spell: "Shield not set",
    icon: "info",
    tone: "text-muted",
    border: "border-muted/40",
  },
};

export function MagicShield({
  result,
  declaredAllergens,
  profileHref,
}: {
  result: WarningResult;
  declaredAllergens: string[];
  profileHref: string;
}) {
  const v = VARIANTS[result.level];
  const findings = [
    ...result.conflicts,
    ...result.crossContact,
    ...result.unknowns,
    ...result.preferenceMismatches,
  ];
  return (
    <section
      aria-labelledby="shield-title"
      data-level={result.level}
      data-testid="magic-shield"
      className={`bh-card relative overflow-hidden border-2 ${v.border} p-5`}
      role={result.level === "CONFLICT" ? "alert" : undefined}
    >
      <div className="flex items-start gap-4">
        <ShieldIcon kind={v.icon} className={`h-12 w-12 shrink-0 ${v.tone}`} />
        <div className="min-w-0">
          <p className={`text-xs font-bold uppercase tracking-[0.18em] ${v.tone}`}>
            Magic Shield · {v.spell}
          </p>
          <h2 id="shield-title" className="mt-1 text-xl font-bold text-ink">
            {result.title}
          </h2>
        </div>
      </div>

      {findings.length > 0 && (
        <ul className="mt-4 space-y-2">
          {result.conflicts.map((f) => (
            <Item key={`c-${f.code}`} icon="alert" tone="text-danger" label="Conflict">{f.text}</Item>
          ))}
          {result.crossContact.map((f) => (
            <Item key={`x-${f.code}`} icon="question" tone="text-caution" label="Cross-contact">{f.text}</Item>
          ))}
          {result.unknowns.map((f) => (
            <Item key={`u-${f.code}`} icon="question" tone="text-caution" label="Unknown">{f.text}</Item>
          ))}
          {result.preferenceMismatches.map((f) => (
            <Item key={`p-${f.code}`} icon="info" tone="text-muted" label="Preference">{f.text}</Item>
          ))}
        </ul>
      )}

      <p className="mt-4 text-sm text-muted">
        <span className="font-semibold text-ink">Declared allergens: </span>
        {declaredAllergens.length > 0 ? declaredAllergens.join(", ") : "none declared"}
      </p>

      {result.level === "NO_PROFILE" && (
        <Link
          href={profileHref}
          className="mt-4 inline-flex min-h-11 items-center rounded-full bg-accent px-5 font-bold text-accent-ink"
        >
          Set up my Magic Shield
        </Link>
      )}

      <p className="mt-4 border-t border-muted/20 pt-3 text-xs leading-relaxed text-muted">
        {SAFETY_DISCLAIMER}
      </p>
    </section>
  );
}

function Item({
  icon,
  tone,
  label,
  children,
}: {
  icon: IconKind;
  tone: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-2 text-sm text-ink">
      <ShieldIcon kind={icon} className={`mt-0.5 h-5 w-5 shrink-0 ${tone}`} />
      <span>
        <span className="sr-only">{label}: </span>
        {children}
      </span>
    </li>
  );
}

/** Compact status pill for recipe lists. Always includes a text label. */
export function ShieldBadge({ level }: { level: WarningLevel }) {
  const map: Record<WarningLevel, { text: string; icon: IconKind; cls: string }> = {
    CONFLICT: { text: "Conflict", icon: "alert", cls: "text-danger border-danger/60" },
    CAUTION: { text: "Check with cook", icon: "question", cls: "text-caution border-caution/60" },
    NO_DECLARED_CONFLICT: { text: "No declared conflict", icon: "shield", cls: "text-magic border-magic/60" },
    NO_PROFILE: { text: "Shield not set", icon: "info", cls: "text-muted border-muted/40" },
  };
  const b = map[level];
  return (
    <span
      data-testid="shield-badge"
      data-level={level}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${b.cls}`}
    >
      <ShieldIcon kind={b.icon} className="h-4 w-4" />
      {b.text}
    </span>
  );
}

type IconKind = "alert" | "question" | "shield" | "info";

function ShieldIcon({ kind, className }: { kind: IconKind; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z" fill="currentColor" fillOpacity="0.14" />
      {kind === "alert" && (
        <>
          <path d="M12 8v5" />
          <path d="M12 16.5h.01" />
        </>
      )}
      {kind === "question" && (
        <>
          <path d="M9.6 9.2a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2-2.4 3.4" />
          <path d="M12 16.5h.01" />
        </>
      )}
      {kind === "shield" && <path d="m8.5 12 2.5 2.5 4.5-5" />}
      {kind === "info" && (
        <>
          <path d="M12 11v5" />
          <path d="M12 7.5h.01" />
        </>
      )}
    </svg>
  );
}
