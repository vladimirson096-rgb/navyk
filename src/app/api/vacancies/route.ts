import { NextResponse } from "next/server";
import { authed, err, readJSON } from "@/lib/server/http";
import { analyzeVacancy } from "@/lib/server/vacancy";

export const maxDuration = 60;

export const POST = authed(async (req, user) => {
  const b = await readJSON<{ description?: string }>(req);
  const d = String(b.description ?? "").trim();
  if (d.length < 80) return err(user.locale === "uz" ? "Vakansiya matni juda qisqa" : "Слишком короткое описание вакансии");
  return NextResponse.json(await analyzeVacancy(user.id, d, user.locale));
});
