import { setThemeAction } from "@/features/neighborhoods/actions";
import { THEME_IDS } from "@/theme/themes";
import { messages, themeText, type Locale } from "@/i18n";

/** Admin-only seasonal switch. Works without JavaScript (one form per theme). */
export function ThemePicker({ neighborhoodId, current, locale = "en" }: { neighborhoodId: string; current: string; locale?: Locale }) {
  const v = messages(locale).village;
  return (
    <section className="bh-card mt-8 p-5" aria-labelledby="theme-title">
      <h2 id="theme-title" className="text-xl font-black text-ink">{v.seasonTitle}</h2>
      <p className="mt-1 text-sm text-muted">
        {v.seasonText}
      </p>
      <ul className="mt-4 grid grid-cols-2 gap-3">
        {THEME_IDS.map((id) => {
          const t = themeText(id, locale);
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
                      {active ? `${v.current} · ` : ""}
                      {v.tier[t.tier]}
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
