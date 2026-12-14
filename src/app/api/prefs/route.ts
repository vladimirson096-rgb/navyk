import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/server/db";
import { getUser } from "@/lib/server/auth";
import { readJSON } from "@/lib/server/http";

export async function POST(req: Request) {
  const b = await readJSON<{ lang?: string; theme?: string }>(req);
  const c = await cookies();
  const opts = { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" as const };
  const user = await getUser().catch(() => null);
  if (b.lang === "ru" || b.lang === "uz") {
    c.set("lang", b.lang, opts);
    if (user) await db()`update users set locale = ${b.lang} where id = ${user.id}`;
  }
  if (b.theme === "light" || b.theme === "dark") {
    c.set("theme", b.theme, opts);
    if (user) await db()`update users set theme = ${b.theme} where id = ${user.id}`;
  }
  return NextResponse.json({ ok: true });
}
