import { db } from "./db";
import { generateJSON, AIError, type ChatTurn } from "./ai";
import { evalSchema, moduleContext, taskSchema, langRule } from "./prompts";
import { findMethodology, findSpec, SALES_FORMATS, INTERVIEW_FORMATS } from "../catalog";
import type { Evaluation, ItemView, Level, Summary, TaskView, TrainingConfig, TrainingView } from "../types";

export class EngineError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

interface Row {
  id: string;
  user_id: string;
  module: "sales" | "interview";
  config: TrainingConfig;
  title: string;
  status: "active" | "finished";
  source: string;
  step: number;
  total: number;
  score: number | null;
  summary: Summary | null;
  deadline: Date | null;
  created_at: Date;
}
interface Msg {
  id: number;
  role: "ai" | "user";
  kind: "task" | "answer" | "eval" | "hint" | "skip";
  content: string;
  data: Record<string, unknown> | null;
  item: number;
  score: number | null;
  skill: string | null;
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
const LEVELS: Level[] = ["easy", "medium", "hard"];

/* ───────────────────────── загрузка ───────────────────────── */

async function load(trainingId: string, userId: string) {
  const sql = db();
  const [t] = await sql<Row[]>`select * from trainings where id = ${trainingId} and user_id = ${userId}`;
  if (!t) throw new EngineError("Тренировка не найдена", 404);
  const msgs = await sql<Msg[]>`select id, role, kind, content, data, item, score, skill from messages where training_id = ${trainingId} order by id`;
  return { t, msgs };
}

function speakerFor(c: TrainingConfig): TaskView["speaker"] {
  if (c.module === "sales") return c.salesFormat === "dialog" || c.salesFormat === "objections" ? "client" : "system";
  return "interviewer";
}

function buildView(t: Row, msgs: Msg[]): TrainingView {
  const hideEval = t.config.exam && t.status === "active";
  const items = new Map<number, ItemView>();
  for (const m of msgs) {
    if (m.kind === "task") {
      const d = (m.data ?? {}) as { context?: string; options?: string[]; skill?: string; speaker?: TaskView["speaker"] };
      items.set(m.item, {
        index: m.item,
        task: { type: d.options ? "quiz" : "open", text: m.content, context: d.context, options: d.options, skill: d.skill, speaker: d.speaker ?? speakerFor(t.config) },
        hints: [],
      });
      continue;
    }
    const it = items.get(m.item);
    if (!it) continue;
    if (m.kind === "hint") it.hints.push(m.content);
    if (m.kind === "answer") it.answer = { text: m.content, choice: (m.data as { choice?: number } | null)?.choice };
    if (m.kind === "skip") it.skipped = true;
    if (m.kind === "eval") it.evaluation = hideEval ? null : (m.data as unknown as Evaluation);
  }
  return {
    id: t.id,
    module: t.module,
    title: t.title,
    status: t.status,
    config: t.config,
    step: t.step,
    total: t.total,
    deadline: t.deadline ? new Date(t.deadline).toISOString() : null,
    score: t.score,
    summary: t.summary,
    items: [...items.values()].sort((a, b) => a.index - b.index),
    canHint: !t.config.exam && t.status === "active",
    createdAt: new Date(t.created_at).toISOString(),
  };
}

/** Короткая стенограмма тренировки — передаётся в каждый промпт, чтобы AI держал контекст. */
function transcript(msgs: Msg[], maxChars = 9000): ChatTurn[] {
  const turns: ChatTurn[] = [];
  for (const m of msgs) {
    if (m.kind === "task") {
      const d = (m.data ?? {}) as { context?: string; options?: string[] };
      turns.push({ role: "assistant", content: `[TASK ${m.item}] ${d.context ? `(${d.context}) ` : ""}${m.content}${d.options ? `\nOptions: ${d.options.map((o, i) => `${i + 1}) ${o}`).join(" ")}` : ""}` });
    } else if (m.kind === "answer") {
      turns.push({ role: "user", content: `[ANSWER ${m.item}] ${m.content}` });
    } else if (m.kind === "eval") {
      turns.push({ role: "assistant", content: `[EVAL ${m.item}] score ${m.score}. ${m.content}` });
    } else if (m.kind === "skip") {
      turns.push({ role: "user", content: `[SKIPPED ${m.item}]` });
    }
  }
  // обрезаем начало, если стенограмма слишком длинная (первое задание сохраняем как якорь)
  let total = turns.reduce((s, t) => s + t.content.length, 0);
  while (total > maxChars && turns.length > 3) {
    const removed = turns.splice(1, 1)[0];
    total -= removed.content.length;
  }
  // Gemini требует, чтобы история начиналась с user
  if (turns[0]?.role === "assistant") turns.unshift({ role: "user", content: "Start the training." });
  return turns;
}

/* ───────────────────────── адаптивная сложность ───────────────────────── */

export async function resolveLevel(userId: string, c: Pick<TrainingConfig, "module" | "difficulty" | "skills" | "methodology">): Promise<Level> {
  if (c.difficulty !== "auto") return c.difficulty;
  const skills = c.module === "sales" ? (c.methodology ? [c.methodology] : []) : c.skills ?? [];
  const sql = db();
  const rows = skills.length
    ? await sql<{ avg: number | null }[]>`select sum(total_score)::float / nullif(sum(attempts),0) as avg from skill_stats where user_id = ${userId} and module = ${c.module} and skill = any(${skills})`
    : await sql<{ avg: number | null }[]>`select sum(total_score)::float / nullif(sum(attempts),0) as avg from skill_stats where user_id = ${userId} and module = ${c.module}`;
  let avg = rows[0]?.avg;
  if (avg == null) {
    const r2 = await sql<{ avg: number | null }[]>`select avg(score)::float as avg from (select score from trainings where user_id = ${userId} and module = ${c.module} and score is not null order by created_at desc limit 5) x`;
    avg = r2[0]?.avg;
  }
  if (avg == null) return "medium";
  return avg < 55 ? "easy" : avg < 80 ? "medium" : "hard";
}

function shiftLevel(level: Level, score: number): Level {
  const i = LEVELS.indexOf(level);
  if (score >= 85 && i < 2) return LEVELS[i + 1];
  if (score < 50 && i > 0) return LEVELS[i - 1];
  return level;
}

/* ───────────────────────── заголовок ───────────────────────── */

export function titleFor(c: TrainingConfig): string {
  const ru = c.locale !== "uz";
  if (c.module === "sales") {
    const f = SALES_FORMATS.find((x) => x.key === c.salesFormat);
    return `${findMethodology(c.methodology)?.key ?? ""} · ${f ? f.label[c.locale] : ""}${c.scenario ? ` · ${c.scenario.title}` : ""}`;
  }
  const f = INTERVIEW_FORMATS.find((x) => x.key === c.interviewFormat);
  const { spec } = findSpec(c.direction, c.spec);
  const role = c.customTopic || c.intake?.position || c.vacancy?.analysis?.title || (spec ? spec.label[c.locale] : ru ? "Собеседование" : "Suhbat");
  return `${role} · ${f ? f.label[c.locale] : ""}`;
}

/* ───────────────────────── генерация задания ───────────────────────── */

interface GenTask {
  text: string;
  context?: string;
  options?: string[];
  correct_index?: number;
  explanation?: string;
  errors?: string[];
  skill?: string;
}

async function generateTask(t: Row, msgs: Msg[], index: number): Promise<GenTask> {
  const c = t.config;
  const isFirstDialog = c.module === "sales" && c.salesFormat === "dialog" && index === 1;
  const prompt = `${taskSchema(c)}
This is task ${index} of ${t.total}. ${isFirstDialog ? "" : "Do NOT repeat earlier tasks or topics from the transcript; cover a different aspect or skill."}
${c.module === "sales" && c.salesFormat === "dialog" && index > 1 ? "The conversation continues: give the client's next turn as the text and keep the same product and personality. Use empty context." : ""}`;
  const out = await generateJSON<GenTask>({
    system: moduleContext(c),
    history: transcript(msgs),
    prompt,
    temperature: 0.9,
  });
  if (!out?.text || typeof out.text !== "string") throw new AIError("AI вернул пустое задание");
  if (c.interviewFormat === "quiz" && c.module === "interview") {
    if (!Array.isArray(out.options) || out.options.length < 2) throw new AIError("AI вернул тест без вариантов");
    out.options = out.options.slice(0, 6).map(String);
    out.correct_index = Math.max(0, Math.min(out.options.length - 1, Number(out.correct_index) || 0));
  } else {
    delete out.options;
  }
  return out;
}

async function insertTask(t: Row, index: number, task: GenTask) {
  const data = {
    context: task.context || undefined,
    options: task.options,
    correct_index: task.correct_index,
    explanation: task.explanation,
    errors: task.errors,
    skill: task.skill || defaultSkill(t.config),
    speaker: speakerFor(t.config),
  };
  await db()`insert into messages (training_id, role, kind, content, data, item, skill)
    values (${t.id}, 'ai', 'task', ${task.text}, ${db().json(JSON.parse(JSON.stringify(data)))}, ${index}, ${data.skill})`;
}

function defaultSkill(c: TrainingConfig) {
  if (c.module === "sales") return c.methodology ?? "sales";
  return c.skills?.[0] ?? c.intake?.missing_skills?.[0] ?? findSpec(c.direction, c.spec).spec?.label.ru ?? c.customTopic ?? "interview";
}

/* ───────────────────────── публичные операции ───────────────────────── */

export async function startTraining(userId: string, input: Omit<TrainingConfig, "level">, source = "web"): Promise<TrainingView> {
  const level = await resolveLevel(userId, input);
  const config: TrainingConfig = { ...input, level, length: Math.max(1, Math.min(15, Math.round(input.length || 5))) };
  if (config.exam) config.examMinutes = Math.max(3, Math.min(120, Math.round(config.examMinutes || config.length * 4)));
  const deadline = config.exam ? new Date(Date.now() + (config.examMinutes ?? 20) * 60000) : null;
  const sql = db();
  const [t] = await sql<Row[]>`insert into trainings (user_id, module, config, title, total, step, source, deadline)
    values (${userId}, ${config.module}, ${sql.json(JSON.parse(JSON.stringify(config)))}, ${titleFor(config)}, ${config.length}, 1, ${source}, ${deadline})
    returning *`;
  try {
    const task = await generateTask(t, [], 1);
    await insertTask(t, 1, task);
  } catch (e) {
    await sql`delete from trainings where id = ${t.id}`;
    throw e;
  }
  return getTraining(t.id, userId);
}

export async function getTraining(id: string, userId: string): Promise<TrainingView> {
  const { t, msgs } = await load(id, userId);
  if (t.status === "active" && t.deadline && new Date(t.deadline).getTime() < Date.now()) {
    return finishTraining(id, userId);
  }
  return buildView(t, msgs);
}

function currentState(t: Row, msgs: Msg[]) {
  const task = [...msgs].reverse().find((m) => m.kind === "task" && m.item === t.step);
  const answered = msgs.some((m) => m.item === t.step && (m.kind === "answer" || m.kind === "skip"));
  return { task, answered };
}

function ensureActive(t: Row) {
  if (t.status !== "active") throw new EngineError("Тренировка уже завершена", 409);
  if (t.deadline && new Date(t.deadline).getTime() < Date.now()) throw new EngineError("Время экзамена вышло", 410);
}

export async function submitAnswer(id: string, userId: string, answer: { text?: string; choice?: number }): Promise<{ view: TrainingView; evaluation: Evaluation | null }> {
  const { t, msgs } = await load(id, userId);
  if (t.status === "active" && t.deadline && new Date(t.deadline).getTime() < Date.now()) {
    const view = await finishTraining(id, userId);
    return { view, evaluation: null };
  }
  ensureActive(t);
  const { task, answered } = currentState(t, msgs);
  if (!task) throw new EngineError("Нет активного задания", 409);
  if (answered) throw new EngineError("На это задание уже есть ответ", 409);
  const c = t.config;
  const td = (task.data ?? {}) as { options?: string[]; correct_index?: number; explanation?: string; errors?: string[]; skill?: string };
  const sql = db();
  let ev: Evaluation;
  let answerText = (answer.text ?? "").trim();

  if (td.options) {
    // тест: проверяем детерминированно, без AI
    const choice = Number(answer.choice);
    if (!Number.isInteger(choice) || choice < 0 || choice >= td.options.length) throw new EngineError("Выберите вариант ответа");
    answerText = td.options[choice];
    const correct = choice === td.correct_index;
    const ru = c.locale !== "uz";
    ev = {
      score: correct ? 100 : 0,
      verdict: correct ? (ru ? "Верно" : "To‘g‘ri") : ru ? `Неверно. Правильный ответ: ${td.options[td.correct_index ?? 0]}` : `Noto‘g‘ri. To‘g‘ri javob: ${td.options[td.correct_index ?? 0]}`,
      criteria: [],
      strengths: [],
      weaknesses: correct ? [] : [td.skill ?? ""].filter(Boolean),
      improved: td.options[td.correct_index ?? 0],
      correct,
      correct_index: td.correct_index,
      explanation: td.explanation,
    };
    await sql`insert into messages (training_id, role, kind, content, data, item) values (${t.id}, 'user', 'answer', ${answerText}, ${sql.json({ choice })}, ${t.step})`;
  } else {
    if (answerText.length < 2) throw new EngineError("Ответ пустой");
    if (answerText.length > 12000) answerText = answerText.slice(0, 12000);
    await sql`insert into messages (training_id, role, kind, content, item) values (${t.id}, 'user', 'answer', ${answerText}, ${t.step})`;
    const hidden = td.errors?.length ? `\nHIDDEN GRADING KEY (the deliberate mistakes in the proposed solution): ${td.errors.join(" | ")}` : "";
    try {
      const raw = await generateJSON<Evaluation>({
        system: moduleContext(c) + "\nYou are now the EVALUATOR. Be objective and consistent.",
        history: transcript(msgs),
        prompt: `Task ${t.step}: ${task.content}${(task.data as { context?: string })?.context ? `\nContext: ${(task.data as { context?: string }).context}` : ""}${hidden}
User's answer:
"""${answerText}"""

${evalSchema(c)}`,
        temperature: 0.2,
      });
      ev = normalizeEval(raw);
    } catch (e) {
      // ответ сохраняем, но откатываем, чтобы пользователь мог отправить повторно
      await sql`delete from messages where training_id = ${t.id} and item = ${t.step} and kind = 'answer'`;
      throw e;
    }
  }

  await sql`insert into messages (training_id, role, kind, content, data, item, score, skill)
    values (${t.id}, 'ai', 'eval', ${ev.verdict}, ${sql.json(JSON.parse(JSON.stringify(ev)))}, ${t.step}, ${ev.score}, ${td.skill ?? null})`;
  await recordSkill(userId, t.module, td.skill ?? defaultSkill(c), ev.score);

  if (c.difficulty === "auto") {
    const next = shiftLevel(c.level, ev.score);
    if (next !== c.level) await sql`update trainings set config = jsonb_set(config, '{level}', ${sql.json(next)}) where id = ${t.id}`;
  }
  const view = await getTraining(id, userId);
  return { view, evaluation: c.exam ? null : ev };
}

function normalizeEval(raw: Evaluation): Evaluation {
  const criteria = (Array.isArray(raw.criteria) ? raw.criteria : [])
    .filter((x) => x && typeof x.name === "string")
    .map((x) => ({ name: x.name, score: clamp(x.score), comment: String(x.comment ?? "") }));
  const score = criteria.length ? clamp(criteria.reduce((s, x) => s + x.score, 0) / criteria.length) : clamp(raw.score);
  const arr = (v: unknown) => (Array.isArray(v) ? v.map(String).filter(Boolean).slice(0, 6) : []);
  return {
    score,
    verdict: String(raw.verdict ?? ""),
    criteria,
    compliance: Array.isArray(raw.compliance)
      ? raw.compliance.map((s) => ({ step: String(s.step ?? ""), name: String(s.name ?? ""), done: Boolean(s.done), comment: String(s.comment ?? "") }))
      : undefined,
    strengths: arr(raw.strengths),
    weaknesses: arr(raw.weaknesses),
    improved: String(raw.improved ?? ""),
    follow_up: raw.follow_up ? String(raw.follow_up) : null,
  };
}

async function recordSkill(userId: string, module: string, skill: string, score: number) {
  await db()`insert into skill_stats (user_id, module, skill, attempts, total_score, last_score)
    values (${userId}, ${module}, ${skill}, 1, ${score}, ${score})
    on conflict (user_id, module, skill) do update set
      attempts = skill_stats.attempts + 1,
      total_score = skill_stats.total_score + excluded.total_score,
      last_score = excluded.last_score,
      updated_at = now()`;
}

export async function getHint(id: string, userId: string): Promise<{ hint: string; view: TrainingView }> {
  const { t, msgs } = await load(id, userId);
  ensureActive(t);
  if (t.config.exam) throw new EngineError("В режиме экзамена подсказки отключены", 403);
  const { task, answered } = currentState(t, msgs);
  if (!task || answered) throw new EngineError("Нет задания для подсказки", 409);
  const prev = msgs.filter((m) => m.kind === "hint" && m.item === t.step).map((m) => m.content);
  const m = findMethodology(t.config.methodology);
  const out = await generateJSON<{ hint: string }>({
    system: moduleContext(t.config) + "\nYou are now a COACH giving a hint.",
    history: transcript(msgs),
    prompt: `Give a short hint (2-4 sentences) for the current task ${t.step}: "${task.content}". Point the direction, key ideas${m ? ` and which ${m.key} steps to cover` : ""}, but do NOT write the full answer. ${prev.length ? `Previous hints (give a NEW, more specific one): ${prev.join(" | ")}` : ""}
For multiple-choice, do not reveal the correct option; help eliminate one wrong idea.
Return JSON: {"hint": "..."}`,
    temperature: 0.5,
  });
  const hint = String(out.hint ?? "").trim();
  if (!hint) throw new AIError("AI не дал подсказку");
  await db()`insert into messages (training_id, role, kind, content, item) values (${t.id}, 'ai', 'hint', ${hint}, ${t.step})`;
  return { hint, view: await getTraining(id, userId) };
}

/** Перейти к следующему заданию. Если текущее не отвечено — оно помечается пропущенным. */
export async function nextTask(id: string, userId: string): Promise<TrainingView> {
  const { t, msgs } = await load(id, userId);
  ensureActive(t);
  const { answered } = currentState(t, msgs);
  const sql = db();
  if (!answered) {
    const already = msgs.some((m) => m.kind === "skip" && m.item === t.step);
    if (already) return buildView(t, msgs);
    await sql`insert into messages (training_id, role, kind, content, item) values (${t.id}, 'user', 'skip', '', ${t.step})`;
    if (t.config.exam) await sql`insert into messages (training_id, role, kind, content, data, item, score) values (${t.id}, 'ai', 'eval', 'skipped', ${sql.json({ score: 0, verdict: "skipped", criteria: [], strengths: [], weaknesses: [], improved: "" })}, ${t.step}, 0)`;
  }
  if (t.step >= t.total) return finishTraining(id, userId);

  const fresh = await load(id, userId);
  const nextIndex = t.step + 1;
  const lastEval = [...fresh.msgs].reverse().find((m) => m.kind === "eval" && m.item === t.step);
  const follow = (lastEval?.data as { follow_up?: string | null } | null)?.follow_up;
  const c = fresh.t.config;
  let task: GenTask;
  if (follow && answered) {
    // диалог/симуляция: следующая реплика клиента или уточняющий вопрос уже сформированы при оценке
    task = { text: follow, skill: lastEval?.skill ?? defaultSkill(c) };
  } else {
    task = await generateTask(fresh.t, fresh.msgs, nextIndex);
  }
  // защита от двойного клика: продвигаем шаг только если его никто не сдвинул раньше
  const moved = await sql`update trainings set step = ${nextIndex} where id = ${t.id} and step = ${t.step} returning id`;
  if (moved.length) await insertTask(fresh.t, nextIndex, task);
  return getTraining(id, userId);
}

export async function finishTraining(id: string, userId: string): Promise<TrainingView> {
  const { t, msgs } = await load(id, userId);
  if (t.status === "finished") return buildView(t, msgs);
  const evals = msgs.filter((m) => m.kind === "eval" && m.score != null);
  const sql = db();
  let summary: Summary;
  if (!evals.length) {
    const ru = t.config.locale !== "uz";
    summary = {
      score: 0,
      verdict: ru ? "Нет оценённых ответов" : "Baholangan javoblar yo‘q",
      strengths: [],
      weaknesses: [],
      recommendations: [ru ? "Ответьте хотя бы на одно задание, чтобы получить разбор." : "Tahlil olish uchun kamida bitta topshiriqqa javob bering."],
      next_focus: [],
    };
  } else {
    const score = clamp(evals.reduce((s, m) => s + (m.score ?? 0), 0) / evals.length);
    try {
      const out = await generateJSON<Omit<Summary, "score">>({
        system: moduleContext(t.config) + "\nYou are now summarising the whole training session.",
        history: transcript(msgs, 14000),
        prompt: `The session is over. Average score: ${score}/100. Summarise objectively based on ALL answers and evaluations above.
Return JSON: {"verdict": "2-3 sentences overall", "strengths": ["3-5 items"], "weaknesses": ["3-5 items"], "recommendations": ["3-5 concrete actions with what to practise next"], "next_focus": ["2-4 short topic names to train next"]}
${langRule(t.config)}`,
        temperature: 0.3,
      });
      const arr = (v: unknown) => (Array.isArray(v) ? v.map(String).filter(Boolean).slice(0, 6) : []);
      summary = { score, verdict: String(out.verdict ?? ""), strengths: arr(out.strengths), weaknesses: arr(out.weaknesses), recommendations: arr(out.recommendations), next_focus: arr(out.next_focus) };
    } catch {
      summary = { score, verdict: "", strengths: [], weaknesses: [], recommendations: [], next_focus: [] };
    }
  }
  await sql`update trainings set status = 'finished', finished_at = now(), score = ${evals.length ? summary.score : null}, summary = ${sql.json(JSON.parse(JSON.stringify(summary)))} where id = ${t.id}`;
  const fresh = await load(id, userId);
  return buildView(fresh.t, fresh.msgs);
}

export async function activeTrainingFor(userId: string, source?: string) {
  const rows = await db()<{ id: string }[]>`select id from trainings where user_id = ${userId} and status = 'active' ${source ? db()`and source = ${source}` : db()``} order by created_at desc limit 1`;
  return rows[0]?.id ?? null;
}
