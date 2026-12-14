import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { authed } from "@/lib/server/http";

type Ctx = { params: Promise<{ id: string }> };

export const DELETE = authed<Ctx>(async (_req, user, { params }) => {
  await db()`delete from scenarios where id = ${(await params).id} and user_id = ${user.id}`;
  return NextResponse.json({ ok: true });
});
