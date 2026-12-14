import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getUser, hashPassword, setSession } from "@/lib/server/auth";
import { err, readJSON, toResponse } from "@/lib/server/http";
import { getPrefs } from "@/lib/server/prefs";

export async function POST(req: Request) {
  try {
    const b = await readJSON<{ email?: string; password?: string; name?: string }>(req);
    const email = String(b.email ?? "").trim().toLowerCase();
    const password = String(b.password ?? "");
    const name = String(b.name ?? "").trim().slice(0, 80) || null;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err("Некорректный email");
    if (password.length < 8) return err("weak");
    const sql = db();
    const exists = await sql`select 1 from users where email = ${email}`;
    if (exists.length) return err("exists", 409);
    const hash = await hashPassword(password);
    const current = await getUser();
    const { locale, theme } = await getPrefs();
    let id: string;
    if (current?.is_guest) {
      // гостевой аккаунт превращается в полноценный — прогресс сохраняется
      await sql`update users set email = ${email}, password_hash = ${hash}, name = coalesce(${name}, name), is_guest = false where id = ${current.id}`;
      id = current.id;
    } else {
      const [u] = await sql<{ id: string }[]>`insert into users (email, password_hash, name, locale, theme) values (${email}, ${hash}, ${name}, ${locale}, ${theme}) returning id`;
      id = u.id;
    }
    await setSession(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return toResponse(e);
  }
}
