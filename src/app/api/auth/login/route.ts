import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { setSession, verifyPassword } from "@/lib/server/auth";
import { err, readJSON, toResponse } from "@/lib/server/http";

export async function POST(req: Request) {
  try {
    const b = await readJSON<{ email?: string; password?: string }>(req);
    const email = String(b.email ?? "").trim().toLowerCase();
    const [u] = await db()<{ id: string; password_hash: string | null }[]>`select id, password_hash from users where email = ${email}`;
    if (!u?.password_hash || !(await verifyPassword(String(b.password ?? ""), u.password_hash))) return err("invalid", 401);
    await setSession(u.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return toResponse(e);
  }
}
