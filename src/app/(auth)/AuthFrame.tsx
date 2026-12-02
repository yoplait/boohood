import Link from "next/link";
import { VillageScene } from "@/components/VillageScene";
import { LocaleSwitch } from "@/components/LocaleSwitch";

export function AuthFrame({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main id="main" className="mx-auto max-w-md px-5 pb-16">
      <div className="flex items-center justify-between pt-8">
        <Link href="/" className="inline-flex min-h-11 items-center font-display text-4xl text-accent">BooHood</Link>
        <LocaleSwitch />
      </div>
      <div className="mt-5 overflow-hidden rounded-3xl border border-muted/15">
        <VillageScene className="block aspect-[750/260] w-full" creatures={false} />
      </div>
      <h1 className="mt-6 text-3xl font-black text-ink">{title}</h1>
      <p className="mt-1 text-muted">{subtitle}</p>
      <div className="bh-card mt-6 p-5">{children}</div>
    </main>
  );
}
