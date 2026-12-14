import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { authed, readJSON } from "@/lib/server/http";

export const PATCH = authed(async (req, user) => {
  const b = await readJSON<{ name?: string }>(req);
  const name = String(b.name ?? "").trim().slice(0, 80);
  if (name) await db()`update users set name = ${name} where id = ${user.id}`;
  return NextResponse.json({ ok: true });
});
