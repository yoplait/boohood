import { setThemeAction } from "@/features/neighborhoods/actions";
import { THEMES, THEME_IDS, TIER_LABEL } from "@/theme/themes";

/** Admin-only seasonal switch. Works without JavaScript (one form per theme). */
export function ThemePicker({ neighborhoodId, current }: { neighborhoodId: string; current: string }) {
  return (
    <section className="bh-card mt-8 p-5" aria-labelledby="theme-title">
      <h2 id="theme-title" className="text-xl font-black text-ink">Village season</h2>
      <p className="mt-1 text-sm text-muted">
        One platform, endless celebrations. Change the look for everyone. Members, recipes, Magic
        Shields and invitation links stay exactly the same.
      </p>
      <ul className="mt-4 grid grid-cols-2 gap-3">
        {THEME_IDS.map((id) => {
          const t = THEMES[id];
          const active = id === current;
          return (
            <li key={id}>
              <form action={setThemeAction}>
                <input type="hidden" name="neighborhoodId" value={neighborhoodId} />
                <input type="hidden" name="theme" value={id} />
                <button
                  type="submit"
                  aria-pressed={active}
                  data-testid={`theme-${id}`}
                  className={`flex min-h-16 w-full items-center gap-2.5 overflow-hidden rounded-2xl border-2 p-3 text-left ${
                    active ? "border-accent bg-surface-2" : "border-muted/20 hover:border-muted/50"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-8 w-8 shrink-0 rounded-full"
                    style={{ background: `linear-gradient(135deg, ${t.swatch[0]} 50%, ${t.swatch[1]} 50%)` }}
                  />
                  <span className="min-w-0">
                    <span className="block break-words text-[15px] font-bold leading-tight text-ink">{t.brand}</span>
                    <span className="block text-xs text-muted">{t.season}</span>
                    <span className="block text-[11px] font-bold text-muted">
                      {active ? "Current · " : ""}
                      {TIER_LABEL[t.tier]}
                    </span>
                  </span>
                </button>
              </form>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
