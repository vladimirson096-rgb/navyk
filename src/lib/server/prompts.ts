import { findMethodology, findSpec, PERSONAS, SPHERES, SALES_FORMATS, INTERVIEW_FORMATS } from "../catalog";
import type { Level, TrainingConfig } from "../types";

const LEVEL_TEXT: Record<Level, string> = {
  easy: "EASY (junior: basic, common situations, clear wording)",
  medium: "MEDIUM (middle: realistic nuances, some ambiguity)",
  hard: "HARD (senior: tricky, multi-layered, high stakes, edge cases)",
};

export function langRule(c: TrainingConfig) {
  return c.locale === "uz"
    ? "LANGUAGE: write ALL user-facing text in Uzbek (Latin script, o‘zbek lotin yozuvi). Technical terms and code may stay in English."
    : "LANGUAGE: write ALL user-facing text in Russian. Technical terms and code may stay in English.";
}

export function salesContext(c: TrainingConfig) {
  const m = findMethodology(c.methodology);
  const sphere = c.customSphere?.trim() || SPHERES.find((s) => s.key === c.sphere)?.label.ru || "общая";
  const persona = PERSONAS.find((p) => p.key === c.persona) ?? PERSONAS[0];
  const fmt = SALES_FORMATS.find((f) => f.key === c.salesFormat)?.label.ru ?? "Диалог";
  const steps = m ? m.steps.map((s) => `${s.code} = ${s.name.ru}: ${s.hint.ru}`).join("; ") : "";
  const sc = c.scenario
    ? `\nUSER SCENARIO (use it as the product and market, do not invent another product):\nTitle: ${c.scenario.title}\nProduct/service: ${c.scenario.product}\nTarget audience: ${c.scenario.audience}\nDetails: ${c.scenario.description}`
    : "";
  const review = c.review?.skills?.length ? `\nREVIEW MODE: focus on the user's weak topics: ${c.review.skills.join(", ")}. Past weak tasks: ${c.review.items.slice(0, 6).join(" | ")}` : "";
  return `You run a sales & marketing training simulator.
METHODOLOGY: ${m?.key ?? "—"} (${m?.title.ru ?? ""}). Steps: ${steps}
BUSINESS SPHERE: ${sphere}
CLIENT PERSONALITY: ${persona.prompt}
FORMAT: ${fmt}
DIFFICULTY: ${LEVEL_TEXT[c.level]}${sc}${review}
${langRule(c)}`;
}

export function interviewContext(c: TrainingConfig) {
  const { direction, spec } = findSpec(c.direction, c.spec);
  const role = c.customTopic?.trim() || c.intake?.position || c.vacancy?.analysis?.title || (spec ? `${spec.label.ru} (${direction?.label.ru})` : "специалист");
  const skills = c.skills?.length ? c.skills : c.intake?.missing_skills?.length ? c.intake.missing_skills : spec?.skills ?? [];
  const fmt = INTERVIEW_FORMATS.find((f) => f.key === c.interviewFormat)?.label.ru ?? "Свободный ответ";
  const vac = c.vacancy
    ? `\nVACANCY (build the interview strictly around its requirements):\n${c.vacancy.description.slice(0, 4000)}${c.vacancy.analysis ? `\nMust-have: ${c.vacancy.analysis.must_have.join(", ")}\nFocus topics: ${c.vacancy.analysis.focus_topics.join(", ")}` : ""}`
    : "";
  const intake = c.intake
    ? `\nCANDIDATE GAP REPORT from resume builder: match with vacancy ${c.intake.match_percent ?? "?"}%. Missing skills to train: ${c.intake.missing_skills.join(", ")}.${c.intake.vacancy_description ? `\nVacancy: ${c.intake.vacancy_description.slice(0, 3000)}` : ""}`
    : "";
  const review = c.review?.skills?.length ? `\nREVIEW MODE: focus on weak topics: ${c.review.skills.join(", ")}. Past weak tasks: ${c.review.items.slice(0, 6).join(" | ")}` : "";
  return `You are an experienced, strict but fair interviewer and career coach.
ROLE BEING INTERVIEWED FOR: ${role}
SKILLS TO COVER (rotate between them): ${skills.join(", ") || "core skills of the role"}
FORMAT: ${fmt}
DIFFICULTY: ${LEVEL_TEXT[c.level]}${vac}${intake}${review}
${langRule(c)}`;
}

export function moduleContext(c: TrainingConfig) {
  return c.module === "sales" ? salesContext(c) : interviewContext(c);
}

export function taskSchema(c: TrainingConfig): string {
  if (c.module === "sales") {
    switch (c.salesFormat) {
      case "dialog":
        return `Start a live sales conversation. Return JSON: {"context": "2-3 sentences for the seller: who the client is, what they came for, what you sell (product, key facts, price)", "text": "the client's first message, in character", "skill": "${c.methodology}"}`;
      case "objections":
        return `Give ONE realistic objection from the client (different from previous ones: price, trust, timing, competitor, need, authority...). Return JSON: {"context": "1-2 sentences: product and stage of the deal", "text": "objection in the client's voice, in character", "skill": "${c.methodology}"}`;
      case "copywriting":
        return `Give a copywriting brief. Return JSON: {"context": "product facts, price, audience insights the writer may use", "text": "the assignment: what text to write (channel: ad / landing block / email / post / message), for whom, length limit, and that it must follow ${c.methodology}", "skill": "${c.methodology}"}`;
      default:
        return `Give a presentation assignment. Return JSON: {"context": "product facts and the listener (who, their role and needs)", "text": "what exactly to present and the time/length limit; the user must structure it with ${c.methodology}", "skill": "${c.methodology}"}`;
    }
  }
  switch (c.interviewFormat) {
    case "quiz":
      return `Give ONE multiple-choice question. Exactly 4 options, one correct, plausible distractors. Return JSON: {"text": "question", "options": ["...","...","...","..."], "correct_index": 0-3, "explanation": "why correct, why others wrong (2-4 sentences)", "skill": "one skill from the list"}`;
    case "case":
      return `Give ONE practical work case with concrete data (numbers, constraints, stakeholders). Return JSON: {"text": "the case and what the candidate must deliver", "skill": "one skill from the list"}`;
    case "bugfix":
      return `Give ONE task with a PROPOSED SOLUTION that contains 2-3 deliberate mistakes (logic, edge case, security, wrong formula or wrong approach — appropriate to the role; use code in markdown fences for technical roles, a written plan/document/calculation for non-technical roles). Do not hint where the mistakes are. Return JSON: {"text": "task statement + the flawed solution", "errors": ["hidden list of the mistakes and correct fixes, for grading"], "skill": "one skill from the list"}`;
    case "simulation":
      return `Ask the NEXT interview question as a live interviewer would (natural tone, may reference previous answers). Return JSON: {"text": "question", "skill": "one skill from the list"}`;
    default:
      return `Ask ONE open interview question that requires a reasoned answer. Return JSON: {"text": "question", "skill": "one skill from the list"}`;
  }
}

export function criteriaFor(c: TrainingConfig): string[] {
  if (c.module === "sales") {
    const base = ["Соблюдение шагов методики", "Фокус на клиенте и выгодах", "Аргументы и доказательства", "Ясность и призыв к действию"];
    if (c.salesFormat === "copywriting") return [...base, "Стиль и структура текста"];
    return [...base, "Работа с характером клиента"];
  }
  if (c.interviewFormat === "bugfix") return ["Найденные ошибки", "Качество исправлений", "Объяснение причин", "Полнота"];
  if (c.interviewFormat === "case") return ["Понимание задачи", "Логика решения", "Учёт ограничений и рисков", "Практичность", "Структура ответа"];
  return ["Корректность", "Глубина и полнота", "Структура и ясность", "Практические примеры"];
}

export function evalSchema(c: TrainingConfig): string {
  const crit = criteriaFor(c);
  const m = findMethodology(c.methodology);
  const compliance =
    c.module === "sales" && m
      ? `,\n "compliance": [${m.steps.map((s) => `{"step":"${s.code}","name":"${s.name.ru}","done":true|false,"comment":"..."}`).join(",")}]`
      : "";
  let follow = `,\n "follow_up": null`;
  if (c.module === "sales" && (c.salesFormat === "dialog" || c.salesFormat === "presentation"))
    follow = `,\n "follow_up": "the client's NEXT reply in character, reacting to what the seller actually said (raise a new doubt, objection or question; if the seller closed well, the client may agree but ask about next steps)"`;
  if (c.module === "interview" && c.interviewFormat === "simulation")
    follow = `,\n "follow_up": "a clarifying follow-up question digging into the weakest or vaguest part of the answer, or a new question if the answer was complete"`;
  return `Evaluate the user's answer objectively. Use ONLY these criteria, each scored 0-100: ${crit.map((x) => `"${x}"`).join(", ")}.
Scale: 90-100 excellent, ready for real work; 75-89 good with minor gaps; 50-74 partial, notable gaps; 25-49 weak; 0-24 off-topic or empty. Be strict: short, generic or off-topic answers must score low. Do not reward length by itself.
Translate criterion names into the user's language.
Return JSON:
{"criteria": [{"name":"...","score":0-100,"comment":"specific, references the answer"}],
 "verdict": "one sentence summary",
 "strengths": ["..."], "weaknesses": ["..."],
 "improved": "a model answer: the user's answer rewritten to score 95+ (keep their facts, fix structure and gaps)"${compliance}${follow}}`;
}
