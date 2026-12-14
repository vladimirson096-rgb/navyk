import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { requireUser } from "@/lib/server/auth";
import { getPrefs } from "@/lib/server/prefs";
import { getDict } from "@/lib/i18n";
import { db } from "@/lib/server/db";
import { Card, PageHead } from "@/components/ui";
import { PlanButton } from "@/components/PlanButton";
import type { LearningPlan, PlanTask } from "@/lib/server/plan";

export const metadata = { title: "План обучения" };

function taskHref(tk: PlanTask) {
  const q = new URLSearchParams({ tab: tk.module });
  if (tk.methodology) q.set("methodology", tk.methodology);
  if (tk.format) q.set("format", tk.format);
  if (tk.skills?.length) q.set("skills", tk.skills.join(","));
  if (tk.topic) q.set("topic", tk.topic);
  return `/train?${q}`;
}

export default async function PlanPage() {
  const user = await requireUser();
  const { locale } = await getPrefs();
  const t = getDict(locale);
  const [row] = await db()<{ plan: LearningPlan; created_at: string }[]>`select plan, created_at::text from learning_plans where user_id = ${user.id} order by created_at desc limit 1`;
  return (
    <>
      <PageHead title={t.plan.title} lead={t.plan.lead} action={<PlanButton label={row ? t.plan.regenerate : t.plan.generate} />} />
      {!row ? (
        <Card className="p-8 text-center text-ink-2">{t.plan.none}</Card>
      ) : (
        <>
          <Card className="p-5 md:p-6">
            <div className="label mb-2 font-mono">{new Date(row.created_at).toLocaleDateString(locale === "uz" ? "uz-Latn-UZ" : "ru-RU")}</div>
            <p className="leading-relaxed">{row.plan.summary}</p>
          </Card>
          <ol className="relative mt-8 space-y-8 border-l border-line pl-6 md:pl-8">
            {row.plan.weeks.map((w) => (
              <li key={w.week} className="relative">
                <span className="absolute -left-[33px] top-0.5 grid size-4 place-items-center rounded-full border-2 border-bg bg-accent md:-left-[41px]" />
                <div className="label">{t.plan.week} {w.week}</div>
                <h3 className="mt-1 text-lg font-semibold">{w.goal}</h3>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {w.tasks.map((tk, i) => (
                    <Card key={i} className="flex flex-col p-4">
                      <div className="label">{tk.module === "sales" ? `${t.train.sales}${tk.methodology ? ` · ${tk.methodology}` : ""}` : t.train.interview}</div>
                      <div className="mt-1 font-medium">{tk.title}</div>
                      <p className="mt-1 flex-1 text-sm text-ink-2">{tk.description}</p>
                      <Link href={taskHref(tk)} className="mt-3 inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4 hover:text-accent">{t.plan.startTask} <ArrowRight className="size-3.5" /></Link>
                    </Card>
                  ))}
                </div>
              </li>
            ))}
          </ol>
          {row.plan.theory.length > 0 && (
            <Card className="mt-8 p-5">
              <div className="label mb-3">{t.kb.title}</div>
              <ul className="space-y-1.5 text-sm">{row.plan.theory.map((x, i) => <li key={i} className="flex gap-2"><span className="text-accent">—</span>{x}</li>)}</ul>
            </Card>
          )}
        </>
      )}
    </>
  );
}
