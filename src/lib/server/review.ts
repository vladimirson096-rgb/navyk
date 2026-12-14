import { weakSpots } from "./stats";
import { METHODOLOGIES, type Locale, type MethodologyKey } from "../catalog";
import type { TrainingConfig } from "../types";

/** Собирает тренировку «работа над ошибками» из слабых навыков и заданий с низким баллом. */
export async function buildReviewConfig(userId: string, module: "sales" | "interview", locale: Locale): Promise<Omit<TrainingConfig, "level"> | null> {
  const w = await weakSpots(userId);
  const skills = w.skills.filter((s) => s.module === module).map((s) => s.skill);
  const items = w.items.filter((i) => i.module === module).map((i) => i.task.slice(0, 220));
  if (!skills.length && !items.length) return null;
  const base = { module, locale, difficulty: "auto" as const, length: 5, exam: false, review: { skills, items } };
  if (module === "sales") {
    const m = (skills.find((s) => METHODOLOGIES.some((x) => x.key === s)) ?? "AIDA") as MethodologyKey;
    return { ...base, methodology: m, salesFormat: "objections", persona: "skeptical", sphere: "b2b" };
  }
  return { ...base, skills: skills.slice(0, 6), interviewFormat: "free" };
}

