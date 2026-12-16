import { env } from "./env";

export class AIError extends Error {}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

interface GenOpts {
  system: string;
  prompt: string;
  history?: ChatTurn[];
  temperature?: number;
  timeoutMs?: number;
}

async function withTimeout<T>(ms: number, fn: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fn(ctrl.signal);
  } finally {
    clearTimeout(t);
  }
}

function parseJSON<T>(raw: string): T {
  const s = raw.trim();
  const attempts = [s];
  // ответ, обёрнутый в ```json … ``` (только если вся строка — блок кода)
  const fence = s.match(/^```(?:json)?\s*([\s\S]*?)```$/);
  if (fence) attempts.push(fence[1].trim());
  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start >= 0 && end > start) attempts.push(s.slice(start, end + 1));
  for (const a of attempts) {
    try {
      return JSON.parse(a) as T;
    } catch {
      /* следующая попытка */
    }
  }
  throw new AIError("AI вернул некорректный JSON");
}

class HttpError extends AIError {
  constructor(public provider: string, public status: number, body: string) {
    super(`${provider} ${status}: ${body.slice(0, 300)}`);
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ───── автоматический выбор моделей: названия у провайдеров меняются, поэтому
   при 404 берём актуальный список моделей и выбираем подходящую ───── */

let geminiModels: { list: string[]; at: number } | null = null;
let groqModel: { id: string; at: number } | null = null;
const CACHE_MS = 6 * 60 * 60 * 1000;

async function listGeminiModels(): Promise<string[]> {
  if (geminiModels && Date.now() - geminiModels.at < CACHE_MS) return geminiModels.list;
  try {
    const res = await withTimeout(10000, (signal) =>
      fetch(`${env.GEMINI_BASE_URL}/v1beta/models?pageSize=200`, { signal, headers: { "x-goog-api-key": env.GEMINI_API_KEY } }),
    );
    if (!res.ok) throw new Error(String(res.status));
    const j = (await res.json()) as { models?: { name: string; supportedGenerationMethods?: string[] }[] };
    const ver = (n: string) => Number(n.match(/gemini-(\d+(?:\.\d+)?)/)?.[1] ?? 0);
    const list = (j.models ?? [])
      .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
      .map((m) => m.name.replace(/^models\//, ""))
      .filter((n) => /^gemini-[\d.]+-flash/.test(n) && !/(tts|image|audio|live|embedding|thinking|exp|preview|\d{3,})/.test(n))
      // сначала flash-lite (быстрее и дешевле), затем flash; внутри — более новые версии
      .sort((x, y) => Number(/lite/.test(y)) - Number(/lite/.test(x)) || ver(y) - ver(x));
    geminiModels = { list, at: Date.now() };
    return list;
  } catch (e) {
    console.error("[ai] gemini models list failed", (e as Error).message);
    return [];
  }
}

/** Модели Gemini в порядке попыток: из настроек, затем доступные альтернативы. */
async function geminiCandidates(): Promise<string[]> {
  const avail = await listGeminiModels();
  const out = [env.GEMINI_MODEL, ...avail].filter((m, i, a) => m && a.indexOf(m) === i);
  // если список получен и настроенной модели в нём нет — не тратим на неё запрос
  return avail.length && !avail.includes(env.GEMINI_MODEL) ? out.slice(1, 4) : out.slice(0, 3);
}

async function resolveGroqModel(force = false): Promise<string> {
  if (!force && groqModel && Date.now() - groqModel.at < CACHE_MS) return groqModel.id;
  if (!force) return env.GROQ_MODEL;
  try {
    const res = await withTimeout(10000, (signal) =>
      fetch(`${env.GROQ_BASE_URL}/models`, { signal, headers: { Authorization: `Bearer ${env.GROQ_API_KEY}` } }),
    );
    if (!res.ok) throw new Error(String(res.status));
    const j = (await res.json()) as { data?: { id: string; active?: boolean }[] };
    const ids = (j.data ?? []).filter((m) => m.active !== false).map((m) => m.id)
      .filter((id) => !/(whisper|tts|guard|prompt|orpheus|playai|distil|compound)/i.test(id));
    const prefs = [/gpt-oss-120b/i, /llama.*70b/i, /llama-4.*maverick/i, /llama-4/i, /qwen/i, /kimi/i, /gpt-oss/i, /llama/i];
    const pick = prefs.map((r) => ids.find((id) => r.test(id))).find(Boolean) ?? ids[0];
    if (!pick) throw new Error("no chat models");
    groqModel = { id: pick, at: Date.now() };
    console.log("[ai] groq model resolved:", pick);
    return pick;
  } catch (e) {
    console.error("[ai] groq models list failed", (e as Error).message);
    return env.GROQ_MODEL;
  }
}

async function geminiCall(model: string, o: GenOpts): Promise<string> {
  const contents = [
    ...(o.history ?? []).map((h) => ({ role: h.role === "assistant" ? "model" : "user", parts: [{ text: h.content }] })),
    { role: "user", parts: [{ text: o.prompt }] },
  ];
  const res = await withTimeout(o.timeoutMs ?? 45000, (signal) =>
    fetch(`${env.GEMINI_BASE_URL}/v1beta/models/${model}:generateContent`, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: o.system }] },
        contents,
        generationConfig: { responseMimeType: "application/json", temperature: o.temperature ?? 0.7 },
      }),
    }),
  );
  if (!res.ok) throw new HttpError(`gemini(${model})`, res.status, await res.text());
  const j = await res.json();
  const text = j?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
  if (!text) throw new AIError(`gemini(${model}) вернул пустой ответ`);
  return text;
}

async function groqCall(model: string, o: GenOpts): Promise<string> {
  const res = await withTimeout(o.timeoutMs ?? 45000, (signal) =>
    fetch(`${env.GROQ_BASE_URL}/chat/completions`, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.GROQ_API_KEY}` },
      body: JSON.stringify({
        model,
        temperature: o.temperature ?? 0.7,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: o.system + "\nRespond with a single valid JSON object only." },
          ...(o.history ?? []),
          { role: "user", content: o.prompt },
        ],
      }),
    }),
  );
  if (!res.ok) throw new HttpError(`groq(${model})`, res.status, await res.text());
  const j = await res.json();
  const text = j?.choices?.[0]?.message?.content ?? "";
  if (!text) throw new AIError(`groq(${model}) вернул пустой ответ`);
  return text;
}

const transient = (e: unknown) => e instanceof HttpError ? [429, 500, 502, 503, 504].includes(e.status) : !(e instanceof HttpError);

/**
 * JSON-генерация. Порядок: модели Gemini (настроенная → доступные альтернативы),
 * при перегрузке — короткая пауза и повтор; затем Groq с автоподбором модели.
 */
export async function generateJSON<T>(o: GenOpts): Promise<T> {
  if (!env.GEMINI_API_KEY && !env.GROQ_API_KEY) throw new AIError("AI не настроен: задайте GEMINI_API_KEY или GROQ_API_KEY");
  const errors: string[] = [];
  const started = Date.now();
  const budgetLeft = () => 50000 - (Date.now() - started);

  if (env.GEMINI_API_KEY) {
    let models = await geminiCandidates();
    for (let i = 0; i < models.length && budgetLeft() > 8000; i++) {
      const model = models[i];
      for (let attempt = 0; attempt < 2 && budgetLeft() > 8000; attempt++) {
        try {
          return parseJSON<T>(await geminiCall(model, { ...o, timeoutMs: Math.min(o.timeoutMs ?? 45000, budgetLeft() - 3000) }));
        } catch (e) {
          errors.push((e as Error).message);
          if (e instanceof HttpError && e.status === 404 && i === 0) {
            geminiModels = null; // список устарел — перечитаем
            models = [model, ...(await geminiCandidates()).filter((m) => m !== model)];
            break;
          }
          if (e instanceof HttpError && !transient(e)) break;
          if (attempt === 0) await sleep(1200);
        }
      }
    }
  }

  if (env.GROQ_API_KEY) {
    let model = await resolveGroqModel();
    for (let attempt = 0; attempt < 3 && budgetLeft() > 4000; attempt++) {
      try {
        return parseJSON<T>(await groqCall(model, { ...o, timeoutMs: Math.min(o.timeoutMs ?? 45000, budgetLeft() - 2000) }));
      } catch (e) {
        errors.push((e as Error).message);
        if (e instanceof HttpError && (e.status === 404 || e.status === 400) && /model/i.test(e.message)) {
          model = await resolveGroqModel(true);
          continue;
        }
        if (e instanceof HttpError && !transient(e)) break;
        await sleep(800);
      }
    }
  }
  console.error("[ai] all providers failed", errors);
  throw new AIError("AI временно недоступен. Попробуйте ещё раз.");
}

/** Распознавание речи: Groq Whisper, резерв — Gemini (аудио → текст). */
export async function transcribe(audio: Blob, filename: string, locale: "ru" | "uz"): Promise<string> {
  const errors: string[] = [];
  if (env.GROQ_API_KEY) {
    // если модель распознавания снимут с поддержки — пробуем whisper-large-v3
    for (const model of [env.GROQ_STT_MODEL, "whisper-large-v3"].filter((m, i, arr) => arr.indexOf(m) === i)) {
      try {
        const fd = new FormData();
        fd.append("file", audio, filename);
        fd.append("model", model);
        fd.append("language", locale);
        fd.append("response_format", "json");
        fd.append("temperature", "0");
        const res = await withTimeout(45000, (signal) =>
          fetch(`${env.GROQ_BASE_URL}/audio/transcriptions`, {
            method: "POST",
            signal,
            headers: { Authorization: `Bearer ${env.GROQ_API_KEY}` },
            body: fd,
          }),
        );
        if (!res.ok) throw new HttpError(`groq-stt(${model})`, res.status, await res.text());
        const j = await res.json();
        const text = String(j.text ?? "").trim();
        if (text) return text;
        throw new Error("empty transcript");
      } catch (e) {
        errors.push((e as Error).message);
        if (!(e instanceof HttpError && (e.status === 404 || e.status === 400))) break;
      }
    }
  }
  if (env.GEMINI_API_KEY) {
    try {
      const buf = Buffer.from(await audio.arrayBuffer()).toString("base64");
      const mime = (audio.type || "audio/ogg").split(";")[0];
      const url = `${env.GEMINI_BASE_URL}/v1beta/models/${(await geminiCandidates())[0] ?? env.GEMINI_MODEL}:generateContent`;
      const res = await withTimeout(45000, (signal) =>
        fetch(url, {
          method: "POST",
          signal,
          headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  { inline_data: { mime_type: mime, data: buf } },
                  { text: `Transcribe this audio verbatim in its original language (${locale === "uz" ? "Uzbek or Russian" : "Russian or Uzbek"}). Output only the transcript text.` },
                ],
              },
            ],
            generationConfig: { temperature: 0 },
          }),
        }),
      );
      if (!res.ok) throw new Error(`Gemini STT ${res.status}`);
      const j = await res.json();
      const text = (j?.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("").trim();
      if (text) return text;
      throw new Error("empty transcript");
    } catch (e) {
      errors.push((e as Error).message);
    }
  }
  console.error("[stt] failed", errors);
  throw new AIError(errors.length ? "Не удалось распознать речь" : "Распознавание речи не настроено: задайте GROQ_API_KEY или GEMINI_API_KEY");
}
