import { NextResponse } from "next/server";
import { authed } from "@/lib/server/http";
import { finishTraining } from "@/lib/server/engine";

type Ctx = { params: Promise<{ id: string }> };
export const maxDuration = 60;

export const POST = authed<Ctx>(async (_req, user, { params }) => {
  return NextResponse.json(await finishTraining((await params).id, user.id));
});
