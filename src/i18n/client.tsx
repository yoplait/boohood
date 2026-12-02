"use client";

import { createContext, useContext } from "react";
import { en, type Messages } from "./en";
import { es } from "./es";
import type { Locale } from "./locale";

const I18nContext = createContext<Locale>("en");

/** Provides the active language to client components (forms, invite panel, copy button). */
export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <I18nContext.Provider value={locale}>{children}</I18nContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(I18nContext);
}

export function useT(): Messages {
  return useLocale() === "es" ? es : en;
}
