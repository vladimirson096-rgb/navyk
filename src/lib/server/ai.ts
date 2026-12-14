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

async function geminiJSON(o: GenOpts): Promise<string> {
  const contents = [
    ...(o.history ?? []).map((h) => ({ role: h.role === "assistant" ? "model" : "user", parts: [{ text: h.content }] })),
    { role: "user", parts: [{ text: o.prompt }] },
  ];
  const url = `${env.GEMINI_BASE_URL}/v1beta/models/${env.GEMINI_MODEL}:generateContent`;
  const res = await withTimeout(o.timeoutMs ?? 45000, (signal) =>
    fetch(url, {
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
  if (!res.ok) throw new AIError(`Gemini ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = await res.json();
  const text = j?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
  if (!text) throw new AIError("Gemini вернул пустой ответ");
  return text;
}

async function groqJSON(o: GenOpts): Promise<string> {
  const res = await withTimeout(o.timeoutMs ?? 45000, (signal) =>
    fetch(`${env.GROQ_BASE_URL}/chat/completions`, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.GROQ_API_KEY}` },
      body: JSON.stringify({
        model: env.GROQ_MODEL,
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
  if (!res.ok) throw new AIError(`Groq ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = await res.json();
  const text = j?.choices?.[0]?.message?.content ?? "";
  if (!text) throw new AIError("Groq вернул пустой ответ");
  return text;
}

/** JSON-генерация: Gemini по умолчанию, Groq — резерв. Повторяем у второго провайдера при любой ошибке. */
export async function generateJSON<T>(o: GenOpts): Promise<T> {
  const providers: Array<[string, (o: GenOpts) => Promise<string>]> = [];
  if (env.GEMINI_API_KEY) providers.push(["gemini", geminiJSON]);
  if (env.GROQ_API_KEY) providers.push(["groq", groqJSON]);
  if (!providers.length) throw new AIError("AI не настроен: задайте GEMINI_API_KEY или GROQ_API_KEY");
  const errors: string[] = [];
  for (const [name, fn] of providers) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return parseJSON<T>(await fn(o));
      } catch (e) {
        errors.push(`${name}: ${(e as Error).message}`);
        if (e instanceof AIError && /\b(400|401|403|404)\b/.test((e as Error).message)) break;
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
    try {
      const fd = new FormData();
      fd.append("file", audio, filename);
      fd.append("model", env.GROQ_STT_MODEL);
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
      if (!res.ok) throw new Error(`Groq STT ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const j = await res.json();
      const text = String(j.text ?? "").trim();
      if (text) return text;
      throw new Error("empty transcript");
    } catch (e) {
      errors.push((e as Error).message);
    }
  }
  if (env.GEMINI_API_KEY) {
    try {
      const buf = Buffer.from(await audio.arrayBuffer()).toString("base64");
      const mime = (audio.type || "audio/ogg").split(";")[0];
      const url = `${env.GEMINI_BASE_URL}/v1beta/models/${env.GEMINI_MODEL}:generateContent`;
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
