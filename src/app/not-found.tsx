import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto grid min-h-dvh max-w-md place-items-center px-5 text-center">
      <div>
        <p aria-hidden="true" className="bh-float text-7xl">👻</p>
        <h1 className="mt-4 text-3xl font-black text-ink">This path is not on the map</h1>
        <p className="mt-2 text-muted">
          The page does not exist, or it belongs to a village you have not joined.
        </p>
        <Link href="/" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-bold text-accent-ink">
          Back to my villages
        </Link>
      </div>
    </main>
  );
}
