"use client";
import { createContext, useContext } from "react";
import type { Dict } from "@/lib/i18n";
import type { Locale } from "@/lib/catalog";

const Ctx = createContext<{ t: Dict; locale: Locale } | null>(null);

export function I18nProvider({ dict, locale, children }: { dict: Dict; locale: Locale; children: React.ReactNode }) {
  return <Ctx.Provider value={{ t: dict, locale }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n outside provider");
  return v;
}
