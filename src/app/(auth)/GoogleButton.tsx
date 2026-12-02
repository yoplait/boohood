/** "Continue with Google". A plain link: works without JavaScript. */
export function GoogleButton({ next }: { next: string }) {
  const href = `/api/auth/google?next=${encodeURIComponent(next)}`;
  return (
    <>
      <a
        href={href}
        data-testid="google-signin"
        className="flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-white px-6 font-bold text-[#1f1f1f] shadow hover:brightness-95"
      >
        <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        Continue with Google
      </a>
      <p className="my-4 flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-muted" aria-hidden="true">
        <span className="h-px flex-1 bg-muted/25" />
        or
        <span className="h-px flex-1 bg-muted/25" />
      </p>
    </>
  );
}

export const GOOGLE_ERRORS: Record<string, string> = {
  google_unavailable: "Google sign-in is not available right now. Use your email instead.",
  google_cancelled: "Google sign-in was cancelled.",
  google_state: "The Google sign-in expired or was opened in another browser. Please try again.",
  google_unverified: "Your Google email is not verified, so we cannot use it to sign in.",
  google_exchange: "Google sign-in failed. Please try again.",
};
