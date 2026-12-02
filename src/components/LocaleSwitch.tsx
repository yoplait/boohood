import { setLocaleAction } from "@/i18n/actions";
import { getI18n } from "@/i18n/server";
import { LOCALES } from "@/i18n";

/** EN · ES switch. Plain forms, so it works without JavaScript. URLs and QR links never change. */
export async function LocaleSwitch({ back }: { back?: string }) {
  const { locale, t } = await getI18n();
  return (
    <div role="group" aria-label={t.common.language} className="flex items-center gap-1 text-xs font-black" data-testid="locale-switch">
      {LOCALES.map((l) => (
        <form key={l} action={setLocaleAction}>
          <input type="hidden" name="locale" value={l} />
          {back && <input type="hidden" name="back" value={back} />}
          <button
            type="submit"
            lang={l}
            aria-pressed={l === locale}
            data-testid={`locale-${l}`}
            className={`min-h-11 min-w-11 rounded-full px-2 uppercase ${l === locale ? "bg-surface-2 text-accent" : "text-muted hover:text-ink"}`}
          >
            {l}
          </button>
        </form>
      ))}
    </div>
  );
}
