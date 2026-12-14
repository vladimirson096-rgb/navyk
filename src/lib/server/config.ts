import { z } from "zod";
import { METHODOLOGIES } from "../catalog";
import type { TrainingConfig, VacancyAnalysis } from "../types";
import { db } from "./db";

const str = (max: number) => z.string().trim().max(max).optional();

export const configSchema = z.object({
  module: z.enum(["sales", "interview"]),
  locale: z.enum(["ru", "uz"]).default("ru"),
  methodology: z.enum(METHODOLOGIES.map((m) => m.key) as [string, ...string[]]).optional(),
  sphere: str(40),
  customSphere: str(200),
  persona: z.enum(["skeptical", "aggressive", "doubting", "interested"]).optional(),
  salesFormat: z.enum(["dialog", "objections", "copywriting", "presentation"]).optional(),
  scenarioId: z.string().uuid().optional(),
  direction: str(40),
  spec: str(40),
  skills: z.array(z.string().trim().max(80)).max(12).optional(),
  customTopic: str(300),
  interviewFormat: z.enum(["free", "quiz", "simulation", "case", "bugfix"]).optional(),
  vacancyId: z.string().uuid().optional(),
  difficulty: z.enum(["easy", "medium", "hard", "auto"]).default("auto"),
  length: z.number().int().min(1).max(15).default(5),
  exam: z.boolean().default(false),
  examMinutes: z.number().int().min(3).max(120).optional(),
});

/** Валидирует ввод пользователя и подтягивает снимки сценария/вакансии из БД. */
export async function buildConfig(userId: string, input: unknown): Promise<Omit<TrainingConfig, "level">> {
  const p = configSchema.parse(input);
  const sql = db();
  const cfg: Omit<TrainingConfig, "level"> = {
    module: p.module,
    locale: p.locale,
    difficulty: p.difficulty,
    length: p.length,
    exam: p.exam,
    examMinutes: p.examMinutes,
  };
  if (p.module === "sales") {
    Object.assign(cfg, {
      methodology: p.methodology ?? "AIDA",
      sphere: p.sphere ?? "retail",
      customSphere: p.customSphere,
      persona: p.persona ?? "skeptical",
      salesFormat: p.salesFormat ?? "dialog",
    });
  } else {
    Object.assign(cfg, {
      direction: p.direction,
      spec: p.spec,
      skills: p.skills,
      customTopic: p.customTopic,
      interviewFormat: p.interviewFormat ?? "free",
    });
  }
  if (p.scenarioId) {
    const [s] = await sql<{ id: string; title: string; product: string; audience: string; description: string; module: string }[]>`
      select id, title, product, audience, description, module from scenarios where id = ${p.scenarioId} and user_id = ${userId}`;
    if (s) {
      cfg.scenario = { id: s.id, title: s.title, product: s.product, audience: s.audience, description: s.description };
      if (s.module === "interview" && !cfg.customTopic) cfg.customTopic = `${s.title}. ${s.product}`.slice(0, 300);
    }
  }
  if (p.vacancyId) {
    const [v] = await sql<{ id: string; title: string | null; description: string; analysis: VacancyAnalysis | null }[]>`
      select id, title, description, analysis from vacancies where id = ${p.vacancyId} and (user_id = ${userId} or user_id is null)`;
    if (v) cfg.vacancy = { id: v.id, title: v.title ?? undefined, description: v.description, analysis: v.analysis ?? undefined };
  }
  return cfg;
}
