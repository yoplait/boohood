import Link from "next/link";

type Item = { href: string; label: string; key: "village" | "recipes" | "profile"; icon: React.ReactNode };

/** Thumb-reachable labelled navigation. Map and AI Witch appear once those features ship. */
export function BottomNav({
  neighborhoodId,
  active,
  labels = { main: "Main", village: "Village", recipes: "Recipes", profile: "Profile" },
}: {
  neighborhoodId?: string;
  active: Item["key"];
  labels?: { main: string; village: string; recipes: string; profile: string };
}) {
  const base = neighborhoodId ? `/n/${neighborhoodId}` : "/";
  const items: Item[] = [
    { key: "village", label: labels.village, href: base, icon: <HouseIcon /> },
    {
      key: "recipes",
      label: labels.recipes,
      href: neighborhoodId ? `${base}/recipes` : "/",
      icon: <BookIcon />,
    },
    {
      key: "profile",
      label: labels.profile,
      href: neighborhoodId ? `/profile?n=${neighborhoodId}` : "/profile",
      icon: <ShieldIcon />,
    },
  ];
  return (
    <nav
      aria-label={labels.main}
      className="fixed inset-x-0 bottom-0 z-20 border-t border-muted/15 bg-night/90 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto flex max-w-xl justify-around">
        {items.map((it) => {
          const isActive = it.key === active;
          return (
            <li key={it.key}>
              <Link
                href={it.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-14 min-w-20 flex-col items-center justify-center gap-0.5 px-3 text-xs font-bold ${
                  isActive ? "text-accent" : "text-muted hover:text-ink"
                }`}
              >
                <span className="h-6 w-6">{it.icon}</span>
                {it.label}
                {isActive && <span className="mt-0.5 h-1 w-6 rounded-full bg-accent" aria-hidden="true" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

const svgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  className: "h-6 w-6",
};

function HouseIcon() {
  return (
    <svg {...svgProps}>
      <path d="M3 11 12 3l9 8" />
      <path d="M5 10v10h14V10" />
      <path d="M10 20v-5h4v5" />
    </svg>
  );
}
function BookIcon() {
  return (
    <svg {...svgProps}>
      <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z" />
      <path d="M4 19a2 2 0 0 1 2-2h13" />
      <path d="m11 7 1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2L8 9.3l2-.3 1-2Z" />
    </svg>
  );
}
function ShieldIcon() {
  return (
    <svg {...svgProps}>
      <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </svg>
  );
}
