"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { Check, ChevronRight, Clock, Flag, Lightbulb, Mic, Send, Square, X } from "lucide-react";
import { Button, Card, ErrorNote, ScoreBadge, ScoreBar, Textarea, scoreTone } from "./ui";
import { Md } from "./Md";
import { useI18n } from "./I18nProvider";
import { api } from "@/lib/client";
import { findMethodology, PERSONAS } from "@/lib/catalog";
import type { Evaluation, ItemView, TrainingView } from "@/lib/types";

type Busy = "" | "answer" | "hint" | "next" | "finish" | "stt";

export function Session({ initial }: { initial: TrainingView }) {
  const { t, locale } = useI18n();
  const [view, setView] = useState(initial);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<Busy>("");
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const current = view.items.find((i) => i.index === view.step);
  const answered = Boolean(current?.answer || current?.skipped);
  const active = view.status === "active";
  const isLast = view.step >= view.total;

  const scroll = () => setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), 60);

  const run = useCallback(async (kind: Busy, fn: () => Promise<TrainingView>) => {
    setBusy(kind);
    setError("");
    try {
      setView(await fn());
      scroll();
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy("");
    }
  }, []);

  const send = (choice?: number) =>
    run("answer", async () => {
      const r = await api<{ view: TrainingView }>(`/api/trainings/${view.id}/answer`, choice != null ? { choice } : { text });
      setText("");
      return r.view;
    });
  const hint = () => run("hint", async () => (await api<{ view: TrainingView }>(`/api/trainings/${view.id}/hint`, {})).view);
  const next = () => run("next", () => api<TrainingView>(`/api/trainings/${view.id}/next`, {}));
  const finish = () => {
    if (!confirm(t.session.finishConfirm)) return;
    run("finish", () => api<TrainingView>(`/api/trainings/${view.id}/finish`, {}));
  };

  // таймер экзамена: по истечении сервер сам завершит тренировку при следующем запросе
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (!view.deadline || !active) return setLeft(null);
    const end = new Date(view.deadline).getTime();
    const tick = () => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        clearInterval(id);
        run("finish", () => api<TrainingView>(`/api/trainings/${view.id}`));
      }
    };
    const id = setInterval(tick, 1000);
    tick();
    return () => clearInterval(id);
  }, [view.deadline, active, view.id, run]);

  const c = view.config;
  const meta: string[] = [];
  if (c.module === "sales") {
    const m = findMethodology(c.methodology);
    if (m) meta.push(m.key);
    const p = PERSONAS.find((x) => x.key === c.persona);
    if (p) meta.push(p.label[locale]);
  }
  meta.push(c.level.toUpperCase());
  if (c.exam) meta.push(t.train.exam);

  return (
    <div className="pb-40">
      <header className="mb-6">
        <div className="flex flex-wrap items-center gap-2">
          {meta.map((m) => (
            <span key={m} className="label rounded-md border border-line px-2 py-0.5">{m}</span>
          ))}
        </div>
        <h1 className="mt-3 text-2xl md:text-3xl font-semibold tracking-tight">{view.title}</h1>
        <div className="mt-4 flex items-center gap-4">
          <div className="flex flex-1 gap-1" aria-label={`${t.session.progress} ${view.step}/${view.total}`}>
            {Array.from({ length: view.total }, (_, i) => {
              const it = view.items.find((x) => x.index === i + 1);
              const s = it?.evaluation?.score;
              return (
                <span key={i} className={clsx("h-1.5 flex-1 rounded-full",
                  s != null ? { good: "bg-good", warn: "bg-warn", bad: "bg-bad" }[scoreTone(s)] : it?.answer ? "bg-ink-3" : i + 1 === view.step && active ? "bg-ink" : "bg-line")} />
              );
            })}
          </div>
          <span className="font-mono text-sm text-ink-2 tabular-nums">{Math.min(view.step, view.total)}/{view.total}</span>
          {left != null && (
            <span className={clsx("inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-mono text-sm tabular-nums", left < 60 ? "bg-bad-soft text-bad" : "bg-sunk")}>
              <Clock className="size-3.5" />
              {String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}
            </span>
          )}
        </div>
      </header>

      <div className="space-y-6">
        {view.items.map((it) => (
          <ItemBlock key={it.index} item={it} exam={c.exam && active} onChoice={active && it.index === view.step && !answered && busy === "" ? (i) => send(i) : undefined} />
        ))}
        {(busy === "answer" || busy === "next" || busy === "hint") && <Thinking />}
      </div>

      {view.status === "finished" && view.summary && <SummaryBlock view={view} />}

      <div ref={bottomRef} />

      {active && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 backdrop-blur md:left-[248px]">
          <div className="mx-auto max-w-5xl px-5 py-3 md:px-10">
            <ErrorNote>{error}</ErrorNote>
            {current && !answered && current.task.type === "open" && (
              <div className="mt-2 flex items-end gap-2">
                <Textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={t.session.yourAnswer}
                  rows={3}
                  className="min-h-20 max-h-64"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && text.trim().length > 1) send();
                  }}
                  disabled={busy !== ""}
                />
                <div className="flex flex-col gap-2">
                  <VoiceButton disabled={busy !== "" && busy !== "stt"} onBusy={(b) => setBusy(b ? "stt" : "")} onText={(s) => setText((cur) => (cur ? cur + " " : "") + s)} onError={setError} />
                  <Button onClick={() => send()} loading={busy === "answer"} disabled={text.trim().length < 2 || busy !== ""} aria-label={t.session.send} className="size-10 !px-0">
                    <Send className="size-4" />
                  </Button>
                </div>
              </div>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {view.canHint && current && !answered && (
                <Button variant="ghost" size="sm" onClick={hint} loading={busy === "hint"} disabled={busy !== ""}>
                  <Lightbulb className="size-4" /> {t.session.hint}
                </Button>
              )}
              <div className="ml-auto flex gap-2">
                <Button variant="ghost" size="sm" onClick={finish} loading={busy === "finish"} disabled={busy !== ""}>
                  <Flag className="size-4" /> {t.session.finish}
                </Button>
                {(!isLast || !answered) && (
                  <Button variant={answered ? "primary" : "outline"} size="sm" onClick={next} loading={busy === "next"} disabled={busy !== ""}>
                    {t.session.next} <ChevronRight className="size-4" />
                  </Button>
                )}
                {isLast && answered && (
                  <Button size="sm" onClick={() => run("finish", () => api<TrainingView>(`/api/trainings/${view.id}/finish`, {}))} loading={busy === "finish"} disabled={busy !== ""}>
                    <Flag className="size-4" /> {t.session.summary}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Thinking() {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-3 text-sm text-ink-3">
      <span className="typing flex gap-1 text-xl leading-none"><span>•</span><span>•</span><span>•</span></span>
      {t.session.thinking}
    </div>
  );
}

function ItemBlock({ item, exam, onChoice }: { item: ItemView; exam: boolean; onChoice?: (i: number) => void }) {
  const { t } = useI18n();
  const who = item.task.speaker === "client" ? t.session.client : item.task.speaker === "interviewer" ? t.session.interviewer : t.session.task;
  const ev = item.evaluation;
  return (
    <section className="rise space-y-3">
      <div className="flex items-center gap-3">
        <span className="font-mono text-xs text-ink-3">{String(item.index).padStart(2, "0")}</span>
        <span className="h-px flex-1 bg-line" />
        {item.task.skill && <span className="label">{item.task.skill}</span>}
      </div>

      <Card className="p-4 md:p-5">
        <div className={clsx("label mb-2", item.task.speaker === "client" && "!text-accent")}>{who}</div>
        {item.task.context && <div className="mb-3 rounded-xl bg-sunk px-3.5 py-2.5 text-sm text-ink-2"><Md text={item.task.context} /></div>}
        <Md text={item.task.text} className="text-[15.5px] leading-relaxed" />
        {item.task.options && (
          <div className="mt-4 grid gap-2">
            {item.task.options.map((o, i) => {
              const chosen = item.answer?.choice === i;
              const correct = ev?.correct_index === i;
              return (
                <button key={i} type="button" disabled={!onChoice} onClick={() => onChoice?.(i)}
                  className={clsx("flex items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-[15px] transition-colors",
                    onChoice && "hover:border-ink",
                    ev && correct && "border-good bg-good-soft",
                    ev && chosen && !correct && "border-bad bg-bad-soft",
                    !ev && chosen && "border-ink bg-sunk",
                    !ev && !chosen && "border-line-strong")}>
                  <span className="mt-0.5 font-mono text-xs text-ink-3">{String.fromCharCode(65 + i)}</span>
                  <span className="flex-1">{o}</span>
                  {ev && correct && <Check className="size-4 text-good" />}
                  {ev && chosen && !correct && <X className="size-4 text-bad" />}
                </button>
              );
            })}
          </div>
        )}
      </Card>

      {item.hints.map((h, i) => (
        <div key={i} className="flex gap-3 rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm">
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-accent" />
          <Md text={h} />
        </div>
      ))}

      {item.answer && item.task.type === "open" && (
        <div className="ml-auto max-w-[92%] rounded-2xl rounded-tr-md bg-ink px-4 py-3 text-bg md:max-w-[80%]">
          <div className="label mb-1 !text-bg/50">{t.session.you}</div>
          <div className="whitespace-pre-wrap text-[15px] leading-relaxed">{item.answer.text}</div>
        </div>
      )}
      {item.skipped && <div className="text-right text-sm text-ink-3">— skip —</div>}

      {ev === null && item.answer && <div className="text-sm text-ink-3">{t.session.examHidden}</div>}
      {ev && <EvalCard ev={ev} />}
    </section>
  );
}

export function EvalCard({ ev }: { ev: Evaluation }) {
  const { t } = useI18n();
  const isQuiz = ev.correct !== undefined;
  const hasBody = Boolean((isQuiz && ev.explanation) || ev.criteria.length || ev.compliance?.length || ev.strengths.length || ev.weaknesses.length || (ev.improved && !isQuiz));
  return (
    <Card className="overflow-hidden">
      <div className={clsx("flex flex-wrap items-center gap-4 px-4 py-3.5 md:px-5", hasBody && "border-b border-line")}>
        <ScoreBadge score={ev.score} size="lg" />
        <p className="flex-1 min-w-48 text-[15px] leading-snug">{ev.verdict}</p>
      </div>
      {hasBody && <div className="space-y-6 p-4 md:p-5">
        {isQuiz && ev.explanation && (
          <div>
            <div className="label mb-2">{t.session.explanation}</div>
            <Md text={ev.explanation} className="text-[15px] text-ink-2" />
          </div>
        )}
        {ev.criteria.length > 0 && (
          <div>
            <div className="label mb-3">{t.session.criteria}</div>
            <div className="grid gap-4 md:grid-cols-2">{ev.criteria.map((c) => <ScoreBar key={c.name} score={c.score} label={c.name} comment={c.comment} />)}</div>
          </div>
        )}
        {ev.compliance && ev.compliance.length > 0 && (
          <div>
            <div className="label mb-3">{t.session.compliance}</div>
            <ol className="grid gap-2">
              {ev.compliance.map((s, i) => (
                <li key={i} className="flex gap-3 rounded-xl border border-line px-3 py-2.5 text-sm">
                  <span className={clsx("grid size-6 shrink-0 place-items-center rounded-md font-mono text-xs font-semibold", s.done ? "bg-good-soft text-good" : "bg-bad-soft text-bad")}>{s.step}</span>
                  <span>
                    <span className="font-medium">{s.name}</span>
                    {s.comment && <span className="block text-ink-2">{s.comment}</span>}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
        {(ev.strengths.length > 0 || ev.weaknesses.length > 0) && (
          <div className="grid gap-5 md:grid-cols-2">
            <List title={t.session.strengths} items={ev.strengths} tone="good" />
            <List title={t.session.weaknesses} items={ev.weaknesses} tone="bad" />
          </div>
        )}
        {ev.improved && !isQuiz && (
          <details className="group rounded-xl bg-sunk px-4 py-3">
            <summary className="cursor-pointer list-none font-medium flex items-center justify-between">
              {t.session.improved}
              <ChevronRight className="size-4 transition-transform group-open:rotate-90" />
            </summary>
            <Md text={ev.improved} className="mt-3 text-[15px] leading-relaxed text-ink-2" />
          </details>
        )}
      </div>}
    </Card>
  );
}

function List({ title, items, tone }: { title: string; items: string[]; tone: "good" | "bad" }) {
  if (!items.length) return null;
  return (
    <div>
      <div className="label mb-2">{title}</div>
      <ul className="space-y-1.5 text-sm">
        {items.map((x, i) => (
          <li key={i} className="flex gap-2">
            <span className={clsx("mt-[7px] size-1.5 shrink-0 rounded-full", tone === "good" ? "bg-good" : "bg-bad")} />
            <span>{x}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SummaryBlock({ view }: { view: TrainingView }) {
  const { t } = useI18n();
  const s = view.summary!;
  const c = view.config;
  const again = c.module === "sales"
    ? `/train?tab=sales&methodology=${c.methodology ?? ""}&format=${c.salesFormat ?? ""}`
    : `/train?tab=interview&direction=${c.direction ?? ""}&spec=${c.spec ?? ""}&format=${c.interviewFormat ?? ""}${c.skills?.length ? `&skills=${encodeURIComponent(c.skills.join(","))}` : ""}`;
  return (
    <section className="rise mt-10">
      <div className="rounded-3xl bg-ink p-6 text-bg md:p-8">
        <div className="label !text-bg/60">{t.session.summary}</div>
        <div className="mt-4 flex flex-wrap items-end gap-6">
          <div className="font-mono text-6xl font-semibold leading-none tabular-nums">{s.score}<span className="text-2xl opacity-50">/100</span></div>
          <p className="max-w-xl flex-1 leading-relaxed opacity-85">{s.verdict}</p>
        </div>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Card className="p-5"><List title={t.session.strengths} items={s.strengths} tone="good" /></Card>
        <Card className="p-5"><List title={t.session.weaknesses} items={s.weaknesses} tone="bad" /></Card>
        <Card className="p-5">
          <div className="label mb-2">{t.session.recommendations}</div>
          <ol className="list-decimal space-y-1.5 pl-4 text-sm">{s.recommendations.map((r, i) => <li key={i}>{r}</li>)}</ol>
        </Card>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={again} className="inline-flex h-10 items-center rounded-xl bg-ink px-4 font-medium text-bg hover:bg-accent hover:text-accent-ink">{t.session.again}</Link>
        <Link href="/review" className="inline-flex h-10 items-center rounded-xl border border-line-strong px-4 font-medium hover:border-ink">{t.session.review}</Link>
      </div>
    </section>
  );
}

function VoiceButton({ onText, onError, onBusy, disabled }: { onText: (s: string) => void; onError: (s: string) => void; onBusy: (b: boolean) => void; disabled: boolean }) {
  const { t } = useI18n();
  const [rec, setRec] = useState<MediaRecorder | null>(null);
  const [loading, setLoading] = useState(false);

  async function startRec() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"].find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
      const r = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      r.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const type = r.mimeType || "audio/webm";
        const blob = new Blob(chunks, { type });
        const ext = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
        const fd = new FormData();
        fd.append("audio", blob, `voice.${ext}`);
        setLoading(true);
        onBusy(true);
        try {
          const res = await api<{ text: string }>("/api/stt", fd);
          onText(res.text);
        } catch (e) {
          onError((e as Error).message);
        } finally {
          setLoading(false);
          onBusy(false);
        }
      };
      r.start();
      setRec(r);
    } catch {
      onError(t.session.micDenied);
    }
  }

  if (rec)
    return (
      <Button variant="danger" className="size-10 !px-0 animate-pulse" aria-label={t.session.stop} onClick={() => { rec.stop(); setRec(null); }}>
        <Square className="size-4" />
      </Button>
    );
  return (
    <Button variant="outline" className="size-10 !px-0" aria-label={t.session.record} title={loading ? t.session.transcribing : t.session.record} onClick={startRec} loading={loading} disabled={disabled}>
      {!loading && <Mic className="size-4" />}
    </Button>
  );
}
