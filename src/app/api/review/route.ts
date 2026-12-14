import { NextResponse } from "next/server";
import { authed, err, readJSON } from "@/lib/server/http";
import { startTraining } from "@/lib/server/engine";
import { buildReviewConfig } from "@/lib/server/review";
import type { Locale } from "@/lib/catalog";

export const maxDuration = 60;

export const POST = authed(async (req, user) => {
  const b = await readJSON<{ module?: string; locale?: Locale }>(req);
  const module = b.module === "sales" ? "sales" : "interview";
  const cfg = await buildReviewConfig(user.id, module, b.locale === "uz" ? "uz" : b.locale === "ru" ? "ru" : user.locale);
  if (!cfg) return err("Нет слабых тем для повторения", 404);
  const view = await startTraining(user.id, cfg, "web");
  return NextResponse.json(view);
});
