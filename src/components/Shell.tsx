import Link from "next/link";
import { BottomNav } from "./BottomNav";
import { signOutAction } from "@/features/auth/actions";
import { getTheme } from "@/theme/themes";
import { getI18n } from "@/i18n/server";
import { LocaleSwitch } from "./LocaleSwitch";

/** Page frame for signed-in screens: header, content column, bottom navigation. */
export async function Shell({
  children,
  neighborhoodId,
  active,
  theme = "halloween",
}: {
  children: React.ReactNode;
  neighborhoodId?: string;
  active: "village" | "recipes" | "profile";
  theme?: string;
}) {
  const brand = getTheme(theme).brand;
  const { t } = await getI18n();
  return (
    <div data-theme={theme} data-testid="theme-root" className="bh-themed min-h-dvh pb-28">
      <header className="mx-auto flex max-w-xl items-center justify-between px-5 pt-5">
        <Link href="/" className="font-display text-3xl tracking-wide text-accent" aria-label={`${brand} home`}>
          {brand}
        </Link>
        <div className="flex items-center gap-1">
          <LocaleSwitch />
          <form action={signOutAction}>
            <button type="submit" className="min-h-11 rounded-full px-3 text-sm font-bold text-muted hover:text-ink">
              {t.common.signOut}
            </button>
          </form>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-xl px-5">
        {children}
      </main>
      <BottomNav neighborhoodId={neighborhoodId} active={active} labels={t.nav} />
    </div>
  );
}
