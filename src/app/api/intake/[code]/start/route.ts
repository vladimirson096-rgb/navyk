import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getUser, setSession } from "@/lib/server/auth";
import { err, readJSON, toResponse } from "@/lib/server/http";
import { getIntake } from "@/lib/server/intake";
import { startTraining } from "@/lib/server/engine";
import type { InterviewFormat } from "@/lib/catalog";

export const maxDuration = 60;

/** Старт тренировки по ссылке из конструктора резюме. Без аккаунта создаётся гостевой — его можно сохранить позже. */
export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params;
    const intake = await getIntake(code);
    if (!intake) return err("not found", 404);
    const b = await readJSON<{ format?: InterviewFormat; locale?: "ru" | "uz" }>(req);
    const sql = db();
    const user = await getUser();
    const locale = b.locale ?? intake.payload.locale ?? user?.locale ?? "ru";
    let userId = user?.id;
    if (!userId) {
      const [u] = await sql<{ id: string }[]>`insert into users (name, is_guest, locale) values (${intake.payload.candidate_name ?? null}, true, ${locale}) returning id`;
      userId = u.id;
      await setSession(userId);
    }
    await sql`update intake_links set uses = uses + 1, user_id = coalesce(user_id, ${userId}) where code = ${code}`;
    const p = intake.payload;
    const view = await startTraining(userId, {
      module: "interview",
      locale,
      difficulty: "auto",
      length: 5,
      exam: false,
      skills: p.missing_skills.slice(0, 8),
      customTopic: p.position,
      interviewFormat: ["free", "quiz", "simulation", "case", "bugfix"].includes(b.format ?? "") ? b.format : "free",
      intake: p,
    });
    return NextResponse.json({ id: view.id });
  } catch (e) {
    return toResponse(e);
  }
}
