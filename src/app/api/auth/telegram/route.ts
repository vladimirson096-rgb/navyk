import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getUser, setSession, verifyTelegramLogin } from "@/lib/server/auth";
import { upsertTelegramUser } from "@/lib/server/users";
import { env } from "@/lib/server/env";

/** Callback Telegram Login Widget (data-auth-url). */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const next = url.searchParams.get("next") || "/dashboard";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  const data: Record<string, string> = {};
  for (const k of ["id", "first_name", "last_name", "username", "photo_url", "auth_date", "hash"]) {
    const v = url.searchParams.get(k);
    if (v != null) data[k] = v;
  }
  if (!verifyTelegramLogin(data)) return NextResponse.redirect(`${env.APP_URL}/login?error=tg`);

  const sql = db();
  const current = await getUser();
  const [owner] = await sql<{ id: string }[]>`select id from users where telegram_id = ${data.id}`;
  let uid: string;
  if (current && !owner) {
    // привязываем Telegram к текущему аккаунту
    await sql`update users set telegram_id = ${data.id}, telegram_username = ${data.username ?? null} where id = ${current.id}`;
    uid = current.id;
  } else if (owner) {
    uid = owner.id;
  } else {
    uid = await upsertTelegramUser({ id: data.id, username: data.username, first_name: data.first_name, last_name: data.last_name });
  }
  await setSession(uid);
  return NextResponse.redirect(`${env.APP_URL}${safeNext}`);
}
