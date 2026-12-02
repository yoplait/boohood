"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { isLocale, LOCALE_COOKIE } from "./locale";
import { nextPathSchema } from "@/features/auth/schemas";

/** Remember the chosen language for a year and return to the same page. */
export async function setLocaleAction(fd: FormData): Promise<void> {
  const locale = fd.get("locale");
  if (isLocale(locale)) {
    (await cookies()).set(LOCALE_COOKIE, locale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }
  const back = fd.get("back") ?? (await headers()).get("referer") ?? "/";
  let path = "/";
  try {
    const u = new URL(String(back), "http://local");
    path = u.pathname + u.search;
  } catch {
    path = "/";
  }
  redirect(nextPathSchema.parse(path));
}
