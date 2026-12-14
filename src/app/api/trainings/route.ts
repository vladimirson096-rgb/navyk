import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { authed, err, readJSON } from "@/lib/server/http";
import { buildConfig } from "@/lib/server/config";
import { startTraining } from "@/lib/server/engine";

export const maxDuration = 60;

export const POST = authed(async (req, user) => {
  try {
    const cfg = await buildConfig(user.id, await readJSON(req));
    const view = await startTraining(user.id, cfg, "web");
    return NextResponse.json(view);
  } catch (e) {
    if (e instanceof ZodError) return err("Некорректные параметры тренировки");
    throw e;
  }
});
