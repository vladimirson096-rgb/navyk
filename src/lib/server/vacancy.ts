import { db } from "./db";
import { generateJSON } from "./ai";
import type { Locale } from "../catalog";
import type { VacancyAnalysis } from "../types";

export async function analyzeVacancy(userId: string | null, description: string, locale: Locale) {
  const text = description.trim().slice(0, 8000);
  const raw = await generateJSON<VacancyAnalysis>({
    system: `You are a senior recruiter. Analyse job postings precisely; never invent requirements that are not implied by the text. ${locale === "uz" ? "Write all text in Uzbek (Latin script)." : "Write all text in Russian."}`,
    prompt: `Job posting:
"""${text}"""
Return JSON: {"title": "position title", "level": "junior|middle|senior|lead", "summary": "2 sentences: what the role is about", "must_have": ["key hard/soft requirements"], "nice_to_have": ["..."], "skills": ["5-8 short skill names to interview on"], "focus_topics": ["4-6 interview topics derived from duties and requirements"], "suggested_format": "free|quiz|simulation|case|bugfix"}`,
    temperature: 0.2,
  });
  const arr = (v: unknown, n = 10) => (Array.isArray(v) ? v.map(String).filter(Boolean).slice(0, n) : []);
  const analysis: VacancyAnalysis = {
    title: String(raw.title ?? "").slice(0, 160),
    level: String(raw.level ?? ""),
    summary: String(raw.summary ?? ""),
    must_have: arr(raw.must_have),
    nice_to_have: arr(raw.nice_to_have),
    skills: arr(raw.skills, 8),
    focus_topics: arr(raw.focus_topics, 6),
    suggested_format: (["free", "quiz", "simulation", "case", "bugfix"].includes(raw.suggested_format) ? raw.suggested_format : "simulation") as VacancyAnalysis["suggested_format"],
  };
  const sql = db();
  const [v] = await sql<{ id: string }[]>`insert into vacancies (user_id, title, description, analysis) values (${userId}, ${analysis.title}, ${text}, ${sql.json(JSON.parse(JSON.stringify(analysis)))}) returning id`;
  return { id: v.id, analysis };
}
