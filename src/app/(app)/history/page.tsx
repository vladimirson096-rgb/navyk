import Link from "next/link";
import clsx from "clsx";
import { requireUser } from "@/lib/server/auth";
import { getPrefs } from "@/lib/server/prefs";
import { getDict } from "@/lib/i18n";
import { db } from "@/lib/server/db";
import { Card, PageHead, ScoreBadge } from "@/components/ui";

export const metadata = { title: "История" };

export default async function History({ searchParams }: { searchParams: Promise<{ module?: string }> }) {
  const user = await requireUser();
  const { locale } = await getPrefs();
  const t = getDict(locale);
  const { module } = await searchParams;
  const mod = module === "sales" || module === "interview" ? module : null;
  const sql = db();
  const rows = await sql<{ id: string; title: string; module: string; status: "active" | "finished"; score: number | null; created_at: string; source: string; total: number; answered: number; exam: boolean }[]>`
    select t.id, t.title, t.module, t.status, t.score, t.created_at::text, t.source, t.total,
      (select count(*)::int from messages m where m.training_id = t.id and m.kind = 'answer') as answered,
      coalesce((t.config->>'exam')::boolean, false) as exam
    from trainings t where t.user_id = ${user.id} ${mod ? sql`and t.module = ${mod}` : sql``}
    order by t.created_at desc limit 200`;
  const tabs = [["", locale === "uz" ? "Hammasi" : "Все"], ["sales", t.train.sales], ["interview", t.train.interview]];
  return (
    <>
      <PageHead title={t.history.title} />
      <div className="mb-5 flex gap-2">
        {tabs.map(([k, label]) => (
          <Link key={k} href={k ? `/history?module=${k}` : "/history"} className={clsx("rounded-xl border px-3 py-1.5 text-sm", (mod ?? "") === k ? "border-ink bg-ink text-bg" : "border-line hover:border-ink")}>{label}</Link>
        ))}
      </div>
      {rows.length === 0 ? (
        <Card className="p-8 text-center text-ink-2">{t.common.empty}</Card>
      ) : (
        <Card className="divide-y divide-line">
          {rows.map((r) => (
            <Link key={r.id} href={`/session/${r.id}`} className="grid grid-cols-[1fr_auto] items-center gap-3 px-5 py-4 hover:bg-sunk/60 md:grid-cols-[1fr_160px_110px_90px]">
              <span className="min-w-0">
                <span className="block truncate font-medium">{r.title}</span>
                <span className="font-mono text-xs text-ink-3">
                  {new Date(r.created_at).toLocaleString(locale === "uz" ? "uz-Latn-UZ" : "ru-RU", { dateStyle: "medium", timeStyle: "short" })}
                  {r.exam ? " · exam" : ""} · {r.source}
                </span>
              </span>
              <span className="hidden text-sm text-ink-2 md:block">{r.module === "sales" ? t.train.sales : t.train.interview}</span>
              <span className="hidden font-mono text-sm text-ink-3 md:block">{r.answered}/{r.total}</span>
              <span className="justify-self-end">{r.score != null ? <ScoreBadge score={r.score} size="sm" /> : <span className="label">{t.history.status[r.status]}</span>}</span>
            </Link>
          ))}
        </Card>
      )}
    </>
  );
}
