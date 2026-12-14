import { NextResponse } from "next/server";
import { authed } from "@/lib/server/http";
import { getTraining } from "@/lib/server/engine";

type Ctx = { params: Promise<{ id: string }> };
export const maxDuration = 60;

export const GET = authed<Ctx>(async (_req, user, { params }) => {
  return NextResponse.json(await getTraining((await params).id, user.id));
});
