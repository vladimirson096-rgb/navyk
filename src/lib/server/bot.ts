// Telegram-бот: только кнопки (inline keyboard), ответы текстом или голосом. Работает и через webhook, и через polling.
import { db } from "./db";
import { env } from "./env";
import { transcribe, AIError } from "./ai";
import { upsertTelegramUser, mergeUsers } from "./users";
import { finishTraining, getHint, getTraining, nextTask, startTraining, submitAnswer, EngineError } from "./engine";
import { buildReviewConfig } from "./review";
import { overview } from "./stats";
import { DIFFICULTIES, DIRECTIONS, INTERVIEW_FORMATS, METHODOLOGIES, PERSONAS, SALES_FORMATS, SPHERES, type Locale } from "../catalog";
import type { Evaluation, IntakePayload, TrainingConfig, TrainingView } from "../types";

/* ───────────── Bot API ───────────── */

type Btn = { text: string; callback_data?: string; url?: string };
type KB = Btn[][];

async function tg<T = unknown>(method: string, params: Record<string, unknown>): Promise<T> {
  const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const j = await res.json();
  if (!j.ok) {
    // «message is not modified» и т.п. не считаем фатальными
    if (!/not modified|query is too old/i.test(j.description ?? "")) console.error(`[tg] ${method}:`, j.description);
    return j as T;
  }
  return j.result as T;
}

const send = (chat: number, text: string, kb?: KB) =>
  tg("sendMessage", { chat_id: chat, text: clip(text), parse_mode: "HTML", link_preview_options: { is_disabled: true }, reply_markup: kb ? { inline_keyboard: kb } : undefined });
const typing = (chat: number) => tg("sendChatAction", { chat_id: chat, action: "typing" });

function clip(s: string, n = 4000) {
  if (s.length <= n) return s;
  // не разрываем HTML-теги грубо: обрезаем и закрываем открытые
  let out = s.slice(0, n - 20);
  for (const tag of ["pre", "code", "b", "i", "blockquote"]) {
    const open = (out.match(new RegExp(`<${tag}[ >]`, "g")) ?? []).length;
    const close = (out.match(new RegExp(`</${tag}>`, "g")) ?? []).length;
    if (open > close) out += `</${tag}>`;
  }
  return out + "\n…";
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** markdown → Telegram HTML */
function md(s: string) {
  return s
    .split(/```/)
    .map((chunk, i) => {
      if (i % 2 === 1) return `<pre>${esc(chunk.replace(/^[a-zA-Z0-9+#-]*\n/, "").replace(/\n$/, ""))}</pre>`;
      return esc(chunk)
        .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/^#{1,6}\s+/gm, "");
    })
    .join("");
}

/* ───────────── тексты ───────────── */

const T = {
  ru: {
    hello: (n: string) => `Привет, ${esc(n)}! 👋\n\nЯ <b>Navyk</b> — тренажёр продаж и собеседований. Выберите, что тренируем. Отвечать можно текстом или голосовым.`,
    menu: "Главное меню. Что тренируем?",
    sales: "🛒 Продажи", interview: "💼 Собеседование", topic: "✍️ Своя тема", review: "🔁 Работа над ошибками", stats: "📊 Мой прогресс", web: "🌐 Открыть сайт", lang: "🇺🇿 O‘zbekcha",
    chooseMethod: "Выберите методику продаж:",
    chooseFormat: "Формат тренировки:",
    choosePersona: "Характер клиента:",
    chooseSphere: "Сфера бизнеса:",
    chooseLevel: "Уровень сложности:",
    chooseDirection: "Направление:",
    chooseSpec: "Специализация:",
    chooseSkills: "Выберите навыки (можно несколько) и нажмите «Далее». Если ничего не выбрать — пройдём все.",
    next: "Далее ➡️", back: "⬅️ Назад", menuBtn: "🏠 Меню",
    askTopic: "Напишите тему тренировки одним сообщением. Например: «собеседование на логиста в e-commerce».",
    starting: "⏳ Готовлю задание…",
    hint: "💡 Подсказка", nextQ: "⏭ Следующий вопрос", finish: "🏁 Завершить", results: "🏁 Итоги",
    task: "Задание", client: "Клиент", interviewer: "Интервьюер",
    answerPrompt: "✍️ Ответьте текстом или голосовым сообщением.",
    score: "Оценка", strengths: "Сильные стороны", weaknesses: "Что улучшить", improved: "Улучшенный вариант", compliance: "Методика",
    summary: "Итоги тренировки", recs: "Рекомендации", again: "🔁 Ещё раз",
    recognized: "🎙 Распознано:", noActive: "Сейчас нет активной тренировки. Выберите, что тренируем:",
    linked: "✅ Telegram привязан к вашему аккаунту на сайте. Прогресс общий.",
    linkBad: "Ссылка привязки недействительна. Сгенерируйте новую в профиле на сайте.",
    intakeBad: "Ссылка на тренировку недействительна или устарела.",
    intakeStart: (p: string, s: string) => `🎯 Тренировка по вашим пробелам для позиции <b>${esc(p)}</b>.\nНавыки: ${esc(s)}`,
    noWeak: "Слабых тем пока нет — пройдите пару тренировок.",
    statsText: (o: { total: number; avg: number | null; best: number | null; streak: number }) => `📊 <b>Ваш прогресс</b>\nТренировок: <b>${o.total}</b>\nСредний балл: <b>${o.avg ?? "—"}</b>\nЛучший: <b>${o.best ?? "—"}</b>\nДней подряд: <b>${o.streak}</b>`,
    weakTitle: "Слабые темы",
    voiceFail: "Не удалось распознать голосовое. Попробуйте ещё раз или ответьте текстом.",
    err: "Ошибка. Попробуйте ещё раз.",
    examHidden: "Ответ принят. В режиме экзамена оценка будет в итогах.",
    answered: "Ответ уже получен. Нажмите «Следующий вопрос».",
  },
  uz: {
    hello: (n: string) => `Salom, ${esc(n)}! 👋\n\nMen <b>Navyk</b> — sotuv va suhbatlar trenajyoriman. Nimani mashq qilamiz, tanlang. Matn yoki ovozli xabar bilan javob berish mumkin.`,
    menu: "Asosiy menyu. Nimani mashq qilamiz?",
    sales: "🛒 Sotuv", interview: "💼 Suhbat", topic: "✍️ O‘z mavzuim", review: "🔁 Xatolar ustida ishlash", stats: "📊 Natijalarim", web: "🌐 Saytni ochish", lang: "🇷🇺 Русский",
    chooseMethod: "Sotuv metodikasini tanlang:",
    chooseFormat: "Mashg‘ulot formati:",
    choosePersona: "Mijoz xarakteri:",
    chooseSphere: "Biznes sohasi:",
    chooseLevel: "Murakkablik darajasi:",
    chooseDirection: "Yo‘nalish:",
    chooseSpec: "Mutaxassislik:",
    chooseSkills: "Ko‘nikmalarni tanlang (bir nechta bo‘lishi mumkin) va «Keyingi» ni bosing. Hech narsa tanlanmasa — hammasini o‘tamiz.",
    next: "Keyingi ➡️", back: "⬅️ Orqaga", menuBtn: "🏠 Menyu",
    askTopic: "Mashg‘ulot mavzusini bitta xabarda yozing. Masalan: «e-commerce’da logist lavozimiga suhbat».",
    starting: "⏳ Topshiriq tayyorlanmoqda…",
    hint: "💡 Maslahat", nextQ: "⏭ Keyingi savol", finish: "🏁 Yakunlash", results: "🏁 Natijalar",
    task: "Topshiriq", client: "Mijoz", interviewer: "Intervyuer",
    answerPrompt: "✍️ Matn yoki ovozli xabar bilan javob bering.",
    score: "Baho", strengths: "Kuchli tomonlar", weaknesses: "Nimani yaxshilash kerak", improved: "Yaxshilangan variant", compliance: "Metodika",
    summary: "Mashg‘ulot natijalari", recs: "Tavsiyalar", again: "🔁 Yana",
    recognized: "🎙 Aniqlandi:", noActive: "Hozir faol mashg‘ulot yo‘q. Nimani mashq qilamiz, tanlang:",
    linked: "✅ Telegram saytdagi akkauntingizga ulandi. Natijalar umumiy.",
    linkBad: "Ulash havolasi yaroqsiz. Saytdagi profilda yangisini yarating.",
    intakeBad: "Mashg‘ulot havolasi yaroqsiz yoki eskirgan.",
    intakeStart: (p: string, s: string) => `🎯 <b>${esc(p)}</b> lavozimi uchun bo‘shliqlaringiz bo‘yicha mashg‘ulot.\nKo‘nikmalar: ${esc(s)}`,
    noWeak: "Hozircha zaif mavzular yo‘q — bir nechta mashg‘ulot o‘ting.",
    statsText: (o: { total: number; avg: number | null; best: number | null; streak: number }) => `📊 <b>Natijalaringiz</b>\nMashg‘ulotlar: <b>${o.total}</b>\nO‘rtacha ball: <b>${o.avg ?? "—"}</b>\nEng yaxshi: <b>${o.best ?? "—"}</b>\nKetma-ket kunlar: <b>${o.streak}</b>`,
    weakTitle: "Zaif mavzular",
    voiceFail: "Ovozli xabarni aniqlab bo‘lmadi. Qayta urinib ko‘ring yoki matn bilan javob bering.",
    err: "Xato. Qayta urinib ko‘ring.",
    examHidden: "Javob qabul qilindi. Imtihon rejimida baho natijalarda bo‘ladi.",
    answered: "Javob allaqachon olingan. «Keyingi savol» ni bosing.",
  },
};

/* ───────────── состояние ───────────── */

interface Draft {
  module?: "sales" | "interview";
  methodology?: string;
  salesFormat?: string;
  persona?: string;
  sphere?: string;
  direction?: string;
  spec?: string;
  skills?: string[];
  customTopic?: string;
  interviewFormat?: string;
}
interface State {
  trainingId?: string;
  await?: "topic";
  draft?: Draft;
}

async function getState(chat: number, userId: string): Promise<State> {
  const [r] = await db()<{ state: State }[]>`select state from tg_states where chat_id = ${chat}`;
  if (!r) await db()`insert into tg_states (chat_id, user_id) values (${chat}, ${userId}) on conflict (chat_id) do update set user_id = excluded.user_id`;
  return r?.state ?? {};
}
async function setState(chat: number, userId: string, s: State) {
  await db()`insert into tg_states (chat_id, user_id, state) values (${chat}, ${userId}, ${db().json(JSON.parse(JSON.stringify(s)))})
    on conflict (chat_id) do update set state = excluded.state, user_id = excluded.user_id, updated_at = now()`;
}

/* ───────────── клавиатуры ───────────── */

const rows = (btns: Btn[], per = 2): KB => {
  const out: KB = [];
  for (let i = 0; i < btns.length; i += per) out.push(btns.slice(i, i + per));
  return out;
};

function mainMenu(loc: Locale): KB {
  const t = T[loc];
  const kb: KB = [
    [{ text: t.sales, callback_data: "s" }, { text: t.interview, callback_data: "i" }],
    [{ text: t.topic, callback_data: "t" }, { text: t.review, callback_data: "rv" }],
    [{ text: t.stats, callback_data: "st" }, { text: t.lang, callback_data: "lang" }],
  ];
  if (env.APP_URL.startsWith("https")) kb.push([{ text: t.web, url: `${env.APP_URL}/dashboard` }]);
  return kb;
}

function trainingKb(loc: Locale, v: TrainingView): KB {
  const t = T[loc];
  const cur = v.items.find((i) => i.index === v.step);
  const answered = Boolean(cur?.answer || cur?.skipped);
  const kb: KB = [];
  if (cur?.task.options && !answered) {
    cur.task.options.forEach((o, i) => kb.push([{ text: `${String.fromCharCode(65 + i)}. ${o}`.slice(0, 60), callback_data: `q:${i}` }]));
  }
  const row: Btn[] = [];
  if (v.canHint && !answered) row.push({ text: t.hint, callback_data: "h" });
  if (v.step < v.total || !answered) row.push({ text: t.nextQ, callback_data: "n" });
  else row.push({ text: t.results, callback_data: "f" });
  kb.push(row);
  kb.push([{ text: t.finish, callback_data: "f" }]);
  return kb;
}

/* ───────────── рендер ───────────── */

function renderTask(loc: Locale, v: TrainingView): string {
  const t = T[loc];
  const it = v.items.find((i) => i.index === v.step);
  if (!it) return "";
  const who = it.task.speaker === "client" ? `🧑‍💼 ${t.client}` : it.task.speaker === "interviewer" ? `🎤 ${t.interviewer}` : `📝 ${t.task}`;
  const parts = [`<b>${t.task} ${v.step}/${v.total}</b>${it.task.skill ? ` · <i>${esc(it.task.skill)}</i>` : ""}`];
  if (it.task.context) parts.push(`<blockquote>${md(it.task.context)}</blockquote>`);
  parts.push(`${who}:\n${md(it.task.text)}`);
  if (!it.task.options) parts.push(`\n<i>${t.answerPrompt}</i>`);
  return parts.join("\n\n");
}

function renderEval(loc: Locale, ev: Evaluation): string {
  const t = T[loc];
  const emoji = ev.score >= 80 ? "🟢" : ev.score >= 55 ? "🟡" : "🔴";
  const out = [`${emoji} <b>${t.score}: ${ev.score}/100</b>\n${esc(ev.verdict)}`];
  if (ev.explanation) out.push(md(ev.explanation));
  if (ev.criteria.length) out.push(ev.criteria.map((c) => `▫️ ${esc(c.name)} — <b>${c.score}</b>\n<i>${esc(c.comment)}</i>`).join("\n"));
  if (ev.compliance?.length) out.push(`<b>${t.compliance}</b>\n` + ev.compliance.map((s) => `${s.done ? "✅" : "❌"} ${esc(s.name)}`).join("\n"));
  if (ev.strengths.length) out.push(`<b>${t.strengths}</b>\n` + ev.strengths.map((s) => `+ ${esc(s)}`).join("\n"));
  if (ev.weaknesses.length) out.push(`<b>${t.weaknesses}</b>\n` + ev.weaknesses.map((s) => `– ${esc(s)}`).join("\n"));
  if (ev.improved && ev.correct === undefined) out.push(`<b>${t.improved}</b>\n<blockquote expandable>${md(ev.improved)}</blockquote>`);
  return out.join("\n\n");
}

function renderSummary(loc: Locale, v: TrainingView): string {
  const t = T[loc];
  const s = v.summary;
  if (!s) return t.summary;
  const out = [`🏁 <b>${t.summary}</b>\n<b>${s.score}/100</b> — ${esc(v.title)}`, esc(s.verdict)];
  if (s.strengths.length) out.push(`<b>${t.strengths}</b>\n` + s.strengths.map((x) => `+ ${esc(x)}`).join("\n"));
  if (s.weaknesses.length) out.push(`<b>${t.weaknesses}</b>\n` + s.weaknesses.map((x) => `– ${esc(x)}`).join("\n"));
  if (s.recommendations.length) out.push(`<b>${t.recs}</b>\n` + s.recommendations.map((x, i) => `${i + 1}. ${esc(x)}`).join("\n"));
  return out.join("\n\n");
}

function summaryKb(loc: Locale, v: TrainingView): KB {
  const t = T[loc];
  const kb: KB = [[{ text: t.again, callback_data: "again" }, { text: t.menuBtn, callback_data: "m" }]];
  if (env.APP_URL.startsWith("https")) kb.push([{ text: t.web, url: `${env.APP_URL}/session/${v.id}` }]);
  return kb;
}

/* ───────────── сценарии ───────────── */

interface Ctx {
  chat: number;
  userId: string;
  loc: Locale;
  state: State;
}

async function showTask(c: Ctx, v: TrainingView) {
  await send(c.chat, renderTask(c.loc, v), trainingKb(c.loc, v));
}

async function begin(c: Ctx, cfg: Omit<TrainingConfig, "level">, intro?: string) {
  const t = T[c.loc];
  await send(c.chat, intro ? `${intro}\n\n${t.starting}` : t.starting);
  await typing(c.chat);
  const v = await startTraining(c.userId, cfg, "telegram");
  c.state = { trainingId: v.id, draft: c.state.draft };
  await setState(c.chat, c.userId, c.state);
  await showTask(c, v);
}

function cfgFromDraft(c: Ctx, d: Draft, difficulty: string): Omit<TrainingConfig, "level"> {
  const base = { locale: c.loc, difficulty: (["easy", "medium", "hard"].includes(difficulty) ? difficulty : "auto") as TrainingConfig["difficulty"], length: 5, exam: false };
  if (d.module === "sales")
    return { ...base, module: "sales", methodology: d.methodology as TrainingConfig["methodology"], salesFormat: d.salesFormat as TrainingConfig["salesFormat"], persona: d.persona, sphere: d.sphere };
  return { ...base, module: "interview", direction: d.direction, spec: d.spec, skills: d.skills?.length ? d.skills : undefined, customTopic: d.customTopic, interviewFormat: (d.interviewFormat ?? "free") as TrainingConfig["interviewFormat"] };
}

async function answer(c: Ctx, text: string | undefined, choice?: number) {
  const t = T[c.loc];
  if (!c.state.trainingId) return send(c.chat, t.noActive, mainMenu(c.loc));
  await typing(c.chat);
  try {
    const { view, evaluation } = await submitAnswer(c.state.trainingId, c.userId, choice != null ? { choice } : { text });
    if (view.status === "finished") return finishShow(c, view);
    const kb = trainingKb(c.loc, view);
    if (evaluation) await send(c.chat, renderEval(c.loc, evaluation), kb);
    else await send(c.chat, t.examHidden, kb);
  } catch (e) {
    if (e instanceof EngineError && e.status === 409) return send(c.chat, t.answered);
    throw e;
  }
}

async function finishShow(c: Ctx, v: TrainingView) {
  await send(c.chat, renderSummary(c.loc, v), summaryKb(c.loc, v));
}

async function onCallback(c: Ctx, data: string, msgId: number) {
  const t = T[c.loc];
  const edit = (text: string, kb?: KB) =>
    tg("editMessageText", { chat_id: c.chat, message_id: msgId, text: clip(text), parse_mode: "HTML", reply_markup: kb ? { inline_keyboard: kb } : undefined });
  const back = (cb: string): Btn[] => [{ text: t.back, callback_data: cb }, { text: t.menuBtn, callback_data: "m" }];
  const d = (c.state.draft ??= {});
  const save = () => setState(c.chat, c.userId, c.state);
  const [cmd, arg] = [data.split(":")[0], data.slice(data.indexOf(":") + 1)];

  switch (cmd) {
    case "m":
      c.state.await = undefined;
      await save();
      return edit(t.menu, mainMenu(c.loc));
    case "lang": {
      c.loc = c.loc === "ru" ? "uz" : "ru";
      await db()`update users set locale = ${c.loc} where id = ${c.userId}`;
      return edit(T[c.loc].menu, mainMenu(c.loc));
    }
    case "s":
      c.state.draft = { module: "sales" };
      await save();
      return edit(t.chooseMethod, [...rows(METHODOLOGIES.map((m) => ({ text: m.key, callback_data: `sm:${m.key}` })), 4), back("m")]);
    case "sm":
      d.methodology = arg;
      await save();
      return edit(`<b>${esc(arg)}</b> — ${esc(METHODOLOGIES.find((m) => m.key === arg)?.title[c.loc] ?? "")}\n\n${t.chooseFormat}`,
        [...rows(SALES_FORMATS.map((f) => ({ text: f.label[c.loc], callback_data: `sf:${f.key}` }))), back("s")]);
    case "sf":
      d.salesFormat = arg;
      await save();
      return edit(t.choosePersona, [...rows(PERSONAS.map((p) => ({ text: p.label[c.loc], callback_data: `sp:${p.key}` }))), back(`sm:${d.methodology}`)]);
    case "sp":
      d.persona = arg;
      await save();
      return edit(t.chooseSphere, [...rows(SPHERES.map((s) => ({ text: s.label[c.loc], callback_data: `ss:${s.key}` }))), back(`sf:${d.salesFormat}`)]);
    case "ss":
      d.sphere = arg;
      await save();
      return edit(t.chooseLevel, [...rows(DIFFICULTIES.map((x) => ({ text: x.label[c.loc], callback_data: `lv:${x.key}` }))), back(`sp:${d.persona}`)]);
    case "i":
      c.state.draft = { module: "interview" };
      await save();
      return edit(t.chooseDirection, [...rows(DIRECTIONS.map((x) => ({ text: x.label[c.loc], callback_data: `id:${x.key}` }))), back("m")]);
    case "id": {
      d.direction = arg;
      await save();
      const dir = DIRECTIONS.find((x) => x.key === arg) ?? DIRECTIONS[0];
      return edit(t.chooseSpec, [...rows(dir.specs.map((s) => ({ text: s.label[c.loc], callback_data: `is:${s.key}` }))), back("i")]);
    }
    case "is":
    case "ik": {
      if (cmd === "is") {
        d.spec = arg;
        d.skills = [];
      }
      const spec = DIRECTIONS.find((x) => x.key === d.direction)?.specs.find((s) => s.key === d.spec);
      if (!spec) return edit(t.menu, mainMenu(c.loc));
      if (cmd === "ik") {
        const sk = spec.skills[Number(arg)];
        if (sk) d.skills = d.skills?.includes(sk) ? d.skills.filter((x) => x !== sk) : [...(d.skills ?? []), sk];
      }
      await save();
      const btns = spec.skills.map((s, i) => ({ text: `${d.skills?.includes(s) ? "✅ " : ""}${s}`, callback_data: `ik:${i}` }));
      return edit(`<b>${esc(spec.label[c.loc])}</b>\n\n${t.chooseSkills}`, [...rows(btns), [{ text: t.next, callback_data: "ifm" }], back(`id:${d.direction}`)]);
    }
    case "ifm":
      return edit(t.chooseFormat, [...rows(INTERVIEW_FORMATS.map((f) => ({ text: f.label[c.loc], callback_data: `if:${f.key}` }))), back(d.customTopic ? "t" : `is:${d.spec}`)]);
    case "if":
      d.interviewFormat = arg;
      await save();
      return edit(t.chooseLevel, [...rows(DIFFICULTIES.map((x) => ({ text: x.label[c.loc], callback_data: `lv:${x.key}` }))), back("ifm")]);
    case "lv":
      await tg("editMessageReplyMarkup", { chat_id: c.chat, message_id: msgId, reply_markup: { inline_keyboard: [] } });
      return begin(c, cfgFromDraft(c, d, arg));
    case "t":
      c.state = { ...c.state, await: "topic", draft: { module: "interview" } };
      await save();
      return edit(t.askTopic, [back("m")]);
    case "rv": {
      const both = await Promise.all([buildReviewConfig(c.userId, "interview", c.loc), buildReviewConfig(c.userId, "sales", c.loc)]);
      const cfg = both.find(Boolean);
      if (!cfg) return edit(t.noWeak, mainMenu(c.loc));
      return begin(c, cfg);
    }
    case "st": {
      const o = await overview(c.userId);
      const weak = o.skills.filter((s) => s.avg < 70).slice(0, 6);
      const txt = t.statsText(o) + (weak.length ? `\n\n<b>${t.weakTitle}</b>\n` + weak.map((s) => `• ${esc(s.skill)} — ${s.avg}`).join("\n") : "");
      return edit(txt, mainMenu(c.loc));
    }
    case "again": {
      if (!c.state.trainingId) return send(c.chat, t.menu, mainMenu(c.loc));
      const prev = await getTraining(c.state.trainingId, c.userId);
      const { level: _lvl, ...cfg } = prev.config;
      void _lvl;
      return begin(c, { ...cfg, review: undefined });
    }
    case "h": {
      if (!c.state.trainingId) return send(c.chat, t.noActive, mainMenu(c.loc));
      await typing(c.chat);
      const { hint, view } = await getHint(c.state.trainingId, c.userId);
      await tg("editMessageReplyMarkup", { chat_id: c.chat, message_id: msgId, reply_markup: { inline_keyboard: [] } });
      return send(c.chat, `💡 ${md(hint)}`, trainingKb(c.loc, view));
    }
    case "n": {
      if (!c.state.trainingId) return send(c.chat, t.noActive, mainMenu(c.loc));
      await tg("editMessageReplyMarkup", { chat_id: c.chat, message_id: msgId, reply_markup: { inline_keyboard: [] } });
      await typing(c.chat);
      const v = await nextTask(c.state.trainingId, c.userId);
      return v.status === "finished" ? finishShow(c, v) : showTask(c, v);
    }
    case "f": {
      if (!c.state.trainingId) return send(c.chat, t.noActive, mainMenu(c.loc));
      await tg("editMessageReplyMarkup", { chat_id: c.chat, message_id: msgId, reply_markup: { inline_keyboard: [] } });
      await typing(c.chat);
      return finishShow(c, await finishTraining(c.state.trainingId, c.userId));
    }
    case "q":
      await tg("editMessageReplyMarkup", { chat_id: c.chat, message_id: msgId, reply_markup: { inline_keyboard: [] } });
      return answer(c, undefined, Number(arg));
  }
}

async function onStart(c: Ctx, payload: string, firstName: string, tgUser: TgUser) {
  const t = T[c.loc];
  if (payload.startsWith("link_")) {
    const token = payload.slice(5);
    const [row] = await db()<{ user_id: string }[]>`delete from link_tokens where token = ${token} and created_at > now() - interval '1 day' returning user_id`;
    if (!row) return send(c.chat, t.linkBad, mainMenu(c.loc));
    // переносим данные бот-аккаунта в веб-аккаунт и привязываем Telegram
    if (row.user_id !== c.userId) {
      await db()`update users set telegram_id = null where id = ${c.userId}`;
      await mergeUsers(c.userId, row.user_id);
    }
    await db()`update users set telegram_id = ${String(tgUser.id)}, telegram_username = ${tgUser.username ?? null} where id = ${row.user_id}`;
    c.userId = row.user_id;
    await setState(c.chat, c.userId, {});
    return send(c.chat, t.linked, mainMenu(c.loc));
  }
  if (payload.startsWith("i_")) {
    const code = payload.slice(2);
    const [link] = await db()<{ payload: IntakePayload }[]>`
      update intake_links set uses = uses + 1, user_id = coalesce(user_id, ${c.userId})
      where code = ${code} and expires_at > now() returning payload`;
    if (!link) return send(c.chat, t.intakeBad, mainMenu(c.loc));
    const p = link.payload;
    const cfg: Omit<TrainingConfig, "level"> = {
      module: "interview", locale: c.loc, difficulty: "auto", length: 5, exam: false,
      skills: p.missing_skills.slice(0, 8), customTopic: p.position, interviewFormat: "free", intake: p,
    };
    return begin(c, cfg, t.intakeStart(p.position, p.missing_skills.join(", ")));
  }
  return send(c.chat, t.hello(firstName), mainMenu(c.loc));
}

/* ───────────── точка входа ───────────── */

interface TgUser { id: number; username?: string; first_name?: string; last_name?: string; language_code?: string }
interface Update {
  update_id: number;
  message?: { message_id: number; chat: { id: number; type: string }; from?: TgUser; text?: string; voice?: { file_id: string; duration: number }; audio?: { file_id: string } };
  callback_query?: { id: string; from: TgUser; data?: string; message?: { message_id: number; chat: { id: number } } };
}

export async function handleUpdate(u: Update) {
  const fresh = await db()`insert into tg_updates (update_id) values (${u.update_id}) on conflict do nothing returning update_id`;
  if (!fresh.length) return; // повторная доставка
  const from = u.message?.from ?? u.callback_query?.from;
  const chat = u.message?.chat.id ?? u.callback_query?.message?.chat.id;
  if (!from || !chat) return;
  if (u.message && u.message.chat.type !== "private") return;

  const userId = await upsertTelegramUser(from);
  const [usr] = await db()<{ locale: Locale; id: string }[]>`select id, locale from users where id = ${userId}`;
  const c: Ctx = { chat, userId, loc: usr?.locale === "uz" ? "uz" : "ru", state: await getState(chat, userId) };
  const t = T[c.loc];

  try {
    if (u.callback_query) {
      await tg("answerCallbackQuery", { callback_query_id: u.callback_query.id });
      if (u.callback_query.data && u.callback_query.message) await onCallback(c, u.callback_query.data, u.callback_query.message.message_id);
      return;
    }
    const m = u.message!;
    if (m.text?.startsWith("/start")) {
      c.state.await = undefined;
      await setState(chat, userId, c.state);
      return await onStart(c, m.text.split(/\s+/)[1] ?? "", from.first_name ?? "", from);
    }
    let text = m.text;
    const fileId = m.voice?.file_id ?? m.audio?.file_id;
    if (fileId) {
      await typing(chat);
      try {
        const f = await tg<{ file_path?: string }>("getFile", { file_id: fileId });
        if (!f.file_path) throw new Error("no file");
        const res = await fetch(`https://api.telegram.org/file/bot${env.TELEGRAM_BOT_TOKEN}/${f.file_path}`);
        const blob = new Blob([await res.arrayBuffer()], { type: "audio/ogg" });
        text = await transcribe(blob, "voice.ogg", c.loc);
        await send(chat, `${t.recognized} <i>${esc(text)}</i>`);
      } catch (e) {
        console.error("[bot] voice", e);
        return await send(chat, t.voiceFail);
      }
    }
    if (!text) return;
    if (c.state.await === "topic") {
      c.state.await = undefined;
      c.state.draft = { module: "interview", customTopic: text.slice(0, 300) };
      await setState(chat, userId, c.state);
      return await send(chat, `✍️ <b>${esc(text.slice(0, 300))}</b>\n\n${t.chooseFormat}`,
        [...rows(INTERVIEW_FORMATS.map((f) => ({ text: f.label[c.loc], callback_data: `if:${f.key}` }))), [{ text: t.menuBtn, callback_data: "m" }]]);
    }
    if (c.state.trainingId) {
      const v = await getTraining(c.state.trainingId, userId).catch(() => null);
      if (v && v.status === "active") return await answer(c, text);
    }
    return await send(chat, t.noActive, mainMenu(c.loc));
  } catch (e) {
    console.error("[bot]", e);
    const msg = e instanceof EngineError || e instanceof AIError ? (e as Error).message : t.err;
    await send(chat, `⚠️ ${esc(msg)}`, [[{ text: t.menuBtn, callback_data: "m" }]]);
  }
}

export async function setWebhook() {
  return tg("setWebhook", {
    url: `${env.APP_URL}/api/telegram/webhook`,
    secret_token: env.TELEGRAM_WEBHOOK_SECRET || undefined,
    allowed_updates: ["message", "callback_query"],
    drop_pending_updates: true,
  });
}
