import { db } from "./db";
import { generateJSON } from "./ai";
import { overview, weakSpots } from "./stats";
import { METHODOLOGIES, DIRECTIONS, type Locale } from "../catalog";
import type { IntakePayload, VacancyAnalysis } from "../types";

export interface PlanTask {
  title: string;
  description: string;
  module: "sales" | "interview";
  methodology?: string;
  format?: string;
  skills?: string[];
  topic?: string;
}
export interface LearningPlan {
  summary: string;
  weeks: { week: number; goal: string; tasks: PlanTask[] }[];
  theory: string[];
}

export async function generatePlan(userId: string, locale: Locale): Promise<LearningPlan> {
  const sql = db();
  const o = await overview(userId);
  const w = await weakSpots(userId);
  const [intake] = await sql<{ payload: IntakePayload }[]>`select payload from intake_links where user_id = ${userId} order by created_at desc limit 1`;
  const [vac] = await sql<{ analysis: VacancyAnalysis | null }[]>`select analysis from vacancies where user_id = ${userId} order by created_at desc limit 1`;
  const recent = await sql<{ title: string; score: number | null; summary: { weaknesses?: string[] } | null }[]>`
    select title, score, summary from trainings where user_id = ${userId} and status = 'finished' order by created_at desc limit 8`;

  const profile = {
    totals: { trainings: o.total, avg: o.avg, best: o.best },
    levels: o.levels,
    skills: o.skills.slice(0, 25),
    weak_skills: w.skills,
    recent: recent.map((r) => ({ title: r.title, score: r.score, weaknesses: r.summary?.weaknesses?.slice(0, 3) })),
    resume_gap_report: intake?.payload ?? null,
    target_vacancy: vac?.analysis ?? null,
  };
  const raw = await generateJSON<LearningPlan>({
    system: `You are a learning coach for sales people and job seekers. You build realistic, specific training plans. ${locale === "uz" ? "Write all text in Uzbek (Latin script)." : "Write all text in Russian."}`,
    prompt: `User progress data (JSON):
${JSON.stringify(profile).slice(0, 7000)}

Available sales methodologies: ${METHODOLOGIES.map((m) => m.key).join(", ")}. Sales formats: dialog, objections, copywriting, presentation.
Interview formats: free, quiz, simulation, case, bugfix. Interview directions/specs: ${DIRECTIONS.map((d) => `${d.key}:${d.specs.map((s) => s.key).join("/")}`).join("; ")}.
If there is little data, build a diagnostic-first plan. Prioritise weak skills, resume gaps and target vacancy.
Return JSON: {"summary": "3-4 sentences: where the user is now and what the plan focuses on",
"weeks": [{"week": 1, "goal": "...", "tasks": [{"title": "...", "description": "what and why, 1-2 sentences", "module": "sales|interview", "methodology": "only for sales", "format": "one of the formats", "skills": ["for interview"], "topic": "optional custom topic for interview"}]}],
"theory": ["3-5 things to read/learn"]}
Make 3-4 weeks with 2-4 tasks each.`,
    temperature: 0.5,
  });
  const plan: LearningPlan = {
    summary: String(raw.summary ?? ""),
    weeks: (Array.isArray(raw.weeks) ? raw.weeks : []).slice(0, 6).map((wk, i) => ({
      week: Number(wk.week) || i + 1,
      goal: String(wk.goal ?? ""),
      tasks: (Array.isArray(wk.tasks) ? wk.tasks : []).slice(0, 5).map((tk) => ({
        title: String(tk.title ?? ""),
        description: String(tk.description ?? ""),
        module: tk.module === "sales" ? "sales" : "interview",
        methodology: METHODOLOGIES.some((m) => m.key === tk.methodology) ? tk.methodology : undefined,
        format: tk.format ? String(tk.format) : undefined,
        skills: Array.isArray(tk.skills) ? tk.skills.map(String).slice(0, 6) : undefined,
        topic: tk.topic ? String(tk.topic).slice(0, 200) : undefined,
      })),
    })),
    theory: Array.isArray(raw.theory) ? raw.theory.map(String).slice(0, 6) : [],
  };
  await sql`insert into learning_plans (user_id, plan) values (${userId}, ${sql.json(JSON.parse(JSON.stringify(plan)))})`;
  return plan;
}
