"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import clsx from "clsx";
import { Briefcase, FileSearch, Megaphone } from "lucide-react";
import { Button, Card, Chips, ErrorNote, Field, Input, Textarea } from "./ui";
import { useI18n } from "./I18nProvider";
import { api } from "@/lib/client";
import { DIFFICULTIES, DIRECTIONS, INTERVIEW_FORMATS, METHODOLOGIES, PERSONAS, SALES_FORMATS, SPHERES, type Difficulty, type InterviewFormat, type MethodologyKey, type SalesFormat } from "@/lib/catalog";
import type { TrainingView, VacancyAnalysis } from "@/lib/types";

type Tab = "sales" | "interview" | "vacancy";
interface ScenarioLite { id: string; title: string; module: "sales" | "interview" }

export interface SetupPreset {
  tab?: Tab;
  methodology?: string;
  salesFormat?: string;
  direction?: string;
  spec?: string;
  skills?: string[];
  scenarioId?: string;
  customTopic?: string;
  interviewFormat?: string;
}

export function TrainSetup({ scenarios, preset }: { scenarios: ScenarioLite[]; preset: SetupPreset }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(preset.tab ?? "sales");

  // продажи
  const [methodology, setMethodology] = useState<MethodologyKey>((METHODOLOGIES.find((m) => m.key === preset.methodology?.toUpperCase())?.key ?? "PAS") as MethodologyKey);
  const [sphere, setSphere] = useState("saas");
  const [customSphere, setCustomSphere] = useState("");
  const [persona, setPersona] = useState("skeptical");
  const [salesFormat, setSalesFormat] = useState<SalesFormat>((SALES_FORMATS.find((f) => f.key === preset.salesFormat)?.key ?? "dialog") as SalesFormat);
  const [scenarioId, setScenarioId] = useState(preset.scenarioId ?? "");

  // собеседование
  const [direction, setDirection] = useState(preset.direction ?? "dev");
  const [spec, setSpec] = useState(preset.spec ?? "frontend");
  const [skills, setSkills] = useState<string[]>(preset.skills ?? []);
  const [customTopic, setCustomTopic] = useState(preset.customTopic ?? "");
  const [iFormat, setIFormat] = useState<InterviewFormat>((INTERVIEW_FORMATS.find((f) => f.key === preset.interviewFormat)?.key ?? "free") as InterviewFormat);

  // вакансия
  const [vacText, setVacText] = useState("");
  const [vacancy, setVacancy] = useState<{ id: string; analysis: VacancyAnalysis } | null>(null);

  // общее
  const [difficulty, setDifficulty] = useState<Difficulty>("auto");
  const [length, setLength] = useState(5);
  const [exam, setExam] = useState(false);
  const [examMinutes, setExamMinutes] = useState(20);
  const [busy, setBusy] = useState<"" | "start" | "analyze">("");
  const [error, setError] = useState("");

  const dir = DIRECTIONS.find((d) => d.key === direction) ?? DIRECTIONS[0];
  const sp = dir.specs.find((s) => s.key === spec) ?? dir.specs[0];
  const methodObj = METHODOLOGIES.find((m) => m.key === methodology)!;
  const salesScenarios = useMemo(() => scenarios.filter((s) => s.module === "sales"), [scenarios]);
  const intScenarios = useMemo(() => scenarios.filter((s) => s.module === "interview"), [scenarios]);

  async function start() {
    setBusy("start");
    setError("");
    const common = { locale, difficulty, length, exam, examMinutes: exam ? examMinutes : undefined };
    let body: Record<string, unknown>;
    if (tab === "sales") {
      body = { ...common, module: "sales", methodology, sphere: customSphere ? undefined : sphere, customSphere: customSphere || undefined, persona, salesFormat, scenarioId: scenarioId || undefined };
    } else if (tab === "interview") {
      body = { ...common, module: "interview", direction, spec: sp.key, skills: skills.length ? skills : undefined, customTopic: customTopic || undefined, interviewFormat: iFormat, scenarioId: scenarioId || undefined };
    } else {
      if (!vacancy) return setBusy("");
      body = { ...common, module: "interview", vacancyId: vacancy.id, skills: vacancy.analysis.skills, interviewFormat: iFormat };
    }
    try {
      const v = await api<TrainingView>("/api/trainings", body);
      router.push(`/session/${v.id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy("");
    }
  }

  async function analyze() {
    setBusy("analyze");
    setError("");
    try {
      const r = await api<{ id: string; analysis: VacancyAnalysis }>("/api/vacancies", { description: vacText });
      setVacancy(r);
      setIFormat(r.analysis.suggested_format);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  const tabs: { key: Tab; title: string; desc: string; icon: typeof Megaphone }[] = [
    { key: "sales", title: t.train.sales, desc: t.train.salesDesc, icon: Megaphone },
    { key: "interview", title: t.train.interview, desc: t.train.interviewDesc, icon: Briefcase },
    { key: "vacancy", title: t.train.vacancy, desc: t.train.vacancyDesc, icon: FileSearch },
  ];

  const commonBlock = (
    <Card className="p-5 md:p-6 space-y-6">
      <Field label={t.train.difficulty}>
        <Chips options={DIFFICULTIES.map((d) => ({ value: d.key, label: d.label[locale] }))} value={difficulty} onChange={setDifficulty} />
      </Field>
      <Field label={`${t.train.length}: ${length}`}>
        <input type="range" min={1} max={15} value={length} onChange={(e) => setLength(Number(e.target.value))} className="w-full accent-[var(--accent)]" />
      </Field>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line p-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" checked={exam} onChange={(e) => setExam(e.target.checked)} className="mt-1 size-4 accent-[var(--accent)]" />
          <span>
            <span className="font-medium">{t.train.exam}</span>
            <span className="block text-sm text-ink-3">{t.train.examDesc}</span>
          </span>
        </label>
        {exam && (
          <label className="flex items-center gap-2 text-sm">
            {t.train.examMinutes}
            <Input type="number" min={3} max={120} value={examMinutes} onChange={(e) => setExamMinutes(Number(e.target.value))} className="w-20 py-1.5" />
          </label>
        )}
      </div>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-3">
        {tabs.map(({ key, title, desc, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => { setTab(key); setScenarioId(""); }}
            className={clsx("rounded-2xl border p-4 text-left transition-colors", tab === key ? "border-ink bg-ink text-bg" : "border-line bg-elev hover:border-ink")}
          >
            <Icon className={clsx("size-5", tab === key ? "text-accent" : "text-ink-3")} />
            <div className="mt-3 font-semibold">{title}</div>
            <div className={clsx("mt-1 text-sm leading-snug", tab === key ? "opacity-70" : "text-ink-3")}>{desc}</div>
          </button>
        ))}
      </div>

      {tab === "sales" && (
        <Card className="p-5 md:p-6 space-y-7">
          <Field label={t.train.methodology}>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {METHODOLOGIES.map((m) => (
                <button key={m.key} type="button" onClick={() => setMethodology(m.key)} aria-pressed={methodology === m.key}
                  className={clsx("rounded-xl border py-2.5 font-mono text-sm font-semibold", methodology === m.key ? "border-ink bg-ink text-bg" : "border-line-strong hover:border-ink")}>
                  {m.key}
                </button>
              ))}
            </div>
            <div className="mt-3 rounded-xl bg-sunk p-3.5 text-sm">
              <div className="font-medium">{methodObj.title[locale]}</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {methodObj.steps.map((s, i) => (
                  <span key={i} className="rounded-md border border-line bg-elev px-2 py-0.5 text-xs">{s.name[locale]}</span>
                ))}
              </div>
            </div>
          </Field>
          <Field label={t.train.format}>
            <Chips options={SALES_FORMATS.map((f) => ({ value: f.key, label: f.label[locale], sub: f.desc[locale] }))} value={salesFormat} onChange={setSalesFormat} />
          </Field>
          <Field label={t.train.persona}>
            <Chips options={PERSONAS.map((p) => ({ value: p.key, label: p.label[locale] }))} value={persona} onChange={setPersona} />
          </Field>
          {salesScenarios.length > 0 && (
            <Field label={t.train.scenario}>
              <Chips options={[{ value: "", label: t.train.noScenario }, ...salesScenarios.map((s) => ({ value: s.id, label: s.title }))]} value={scenarioId} onChange={setScenarioId} />
            </Field>
          )}
          {!scenarioId && (
            <Field label={t.train.sphere}>
              <Chips options={SPHERES.map((s) => ({ value: s.key, label: s.label[locale] }))} value={customSphere ? "" : sphere} onChange={(v) => { setSphere(v); setCustomSphere(""); }} />
              <Input className="mt-3" placeholder={t.train.customSphere} value={customSphere} onChange={(e) => setCustomSphere(e.target.value)} maxLength={200} />
            </Field>
          )}
        </Card>
      )}

      {tab === "interview" && (
        <Card className="p-5 md:p-6 space-y-7">
          <Field label={t.train.direction}>
            <Chips options={DIRECTIONS.map((d) => ({ value: d.key, label: d.label[locale] }))} value={direction}
              onChange={(v) => { setDirection(v); setSpec(DIRECTIONS.find((d) => d.key === v)!.specs[0].key); setSkills([]); }} />
          </Field>
          <Field label={t.train.specialization}>
            <Chips options={dir.specs.map((s) => ({ value: s.key, label: s.label[locale] }))} value={sp.key} onChange={(v) => { setSpec(v); setSkills([]); }} />
          </Field>
          <Field label={t.train.skills}>
            <Chips multiple options={[...new Set([...sp.skills, ...skills])].map((s) => ({ value: s, label: s }))} value={skills}
              onChange={(v) => setSkills((cur) => (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]))} />
          </Field>
          <Field label={`${t.train.customTopic} · ${t.common.optional}`}>
            <Input placeholder={t.train.customTopicPh} value={customTopic} onChange={(e) => setCustomTopic(e.target.value)} maxLength={300} />
          </Field>
          {intScenarios.length > 0 && (
            <Field label={t.train.scenario}>
              <Chips options={[{ value: "", label: t.train.noScenario }, ...intScenarios.map((s) => ({ value: s.id, label: s.title }))]} value={scenarioId} onChange={setScenarioId} />
            </Field>
          )}
          <Field label={t.train.format}>
            <Chips options={INTERVIEW_FORMATS.map((f) => ({ value: f.key, label: f.label[locale], sub: f.desc[locale] }))} value={iFormat} onChange={setIFormat} />
          </Field>
        </Card>
      )}

      {tab === "vacancy" && (
        <Card className="p-5 md:p-6 space-y-6">
          <Field label={t.train.vacancyText}>
            <Textarea rows={10} placeholder={t.train.vacancyPh} value={vacText} onChange={(e) => { setVacText(e.target.value); setVacancy(null); }} maxLength={8000} />
          </Field>
          {!vacancy && (
            <Button variant="outline" onClick={analyze} loading={busy === "analyze"} disabled={vacText.trim().length < 80}>
              {t.train.analyze}
            </Button>
          )}
          {vacancy && (
            <div className="rise space-y-5 rounded-xl border border-line p-4">
              <div>
                <div className="label">{t.train.analysis}</div>
                <div className="mt-1 text-lg font-semibold">{vacancy.analysis.title} <span className="font-mono text-sm text-ink-3">· {vacancy.analysis.level}</span></div>
                <p className="mt-1 text-sm text-ink-2">{vacancy.analysis.summary}</p>
              </div>
              <div className="grid gap-4 md:grid-cols-3 text-sm">
                {[
                  [t.train.mustHave, vacancy.analysis.must_have],
                  [t.train.niceToHave, vacancy.analysis.nice_to_have],
                  [t.train.focus, vacancy.analysis.focus_topics],
                ].map(([label, list]) => (
                  <div key={label as string}>
                    <div className="label mb-2">{label as string}</div>
                    <ul className="space-y-1">{(list as string[]).map((x) => <li key={x} className="flex gap-2"><span className="text-accent">—</span>{x}</li>)}</ul>
                  </div>
                ))}
              </div>
              <Field label={t.train.format}>
                <Chips options={INTERVIEW_FORMATS.map((f) => ({ value: f.key, label: f.label[locale] }))} value={iFormat} onChange={setIFormat} />
              </Field>
            </div>
          )}
        </Card>
      )}

      {commonBlock}

      <ErrorNote>{error}</ErrorNote>
      <div className="flex justify-end">
        <Button size="lg" onClick={start} loading={busy === "start"} disabled={tab === "vacancy" && !vacancy}>
          {t.train.startBtn}
        </Button>
      </div>
    </div>
  );
}
