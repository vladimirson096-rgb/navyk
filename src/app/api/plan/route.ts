import { NextResponse } from "next/server";
import { authed, readJSON } from "@/lib/server/http";
import { generatePlan } from "@/lib/server/plan";

export const maxDuration = 60;

export const POST = authed(async (req, user) => {
  const b = await readJSON<{ locale?: string }>(req);
  return NextResponse.json(await generatePlan(user.id, b.locale === "uz" ? "uz" : b.locale === "ru" ? "ru" : user.locale));
});
