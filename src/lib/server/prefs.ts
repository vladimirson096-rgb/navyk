import { cookies } from "next/headers";
import type { Locale } from "../catalog";
import { getUser } from "./auth";

export async function getPrefs(): Promise<{ locale: Locale; theme: "light" | "dark" }> {
  const c = await cookies();
  const lang = c.get("lang")?.value;
  const theme = c.get("theme")?.value;
  let user = null;
  if (!lang || !theme) user = await getUser().catch(() => null);
  return {
    locale: lang === "uz" || lang === "ru" ? lang : user?.locale ?? "ru",
    theme: theme === "dark" || theme === "light" ? theme : user?.theme ?? "light",
  };
}
