import { NextResponse } from "next/server";
import { authed, readJSON } from "@/lib/server/http";
import { submitAnswer } from "@/lib/server/engine";

type Ctx = { params: Promise<{ id: string }> };
export const maxDuration = 60;

export const POST = authed<Ctx>(async (req, user, { params }) => {
  const b = await readJSON<{ text?: string; choice?: number }>(req);
  return NextResponse.json(await submitAnswer((await params).id, user.id, b));
});
