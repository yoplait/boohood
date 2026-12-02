import Link from "next/link";
import { getI18n } from "@/i18n/server";

export default async function NotFound() {
  const { t } = await getI18n();
  const nf = t.notFound;
  return (
    <main id="main" className="mx-auto grid min-h-dvh max-w-md place-items-center px-5 text-center">
      <div>
        <p aria-hidden="true" className="bh-float text-7xl">👻</p>
        <h1 className="mt-4 text-3xl font-black text-ink">{nf.title}</h1>
        <p className="mt-2 text-muted">
          {nf.text}
        </p>
        <Link href="/" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-bold text-accent-ink">
          {nf.back}
        </Link>
      </div>
    </main>
  );
}
