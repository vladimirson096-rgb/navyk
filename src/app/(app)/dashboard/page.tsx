import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { requireUser } from "@/lib/server/auth";
import { getPrefs } from "@/lib/server/prefs";
import { getDict } from "@/lib/i18n";
import { overview } from "@/lib/server/stats";
import { Card, PageHead, ScoreBadge, ScoreBar } from "@/components/ui";
import { ProgressChart } from "@/components/ProgressChart";
import { GuestBanner } from "@/components/GuestBanner";

export const metadata = { title: "Дашборд" };

export default async function Dashboard() {
  const user = await requireUser();
  const { locale } = await getPrefs();
  const t = getDict(locale);
  const o = await overview(user.id);
  const levelName = (avg: number) => (avg < 55 ? "Junior" : avg < 80 ? "Middle" : "Senior");
  const weak = o.skills.filter((s) => s.avg < 70).sort((a, b) => a.avg - b.avg).slice(0, 6);

  const stats = [
    [t.dash.total, o.total],
    [t.dash.avg, o.avg ?? "—"],
    [t.dash.best, o.best ?? "—"],
    [t.dash.streak, o.streak],
  ];

  return (
    <>
      <PageHead
        title={`${t.dash.title}${user.name ? ` · ${user.name}` : ""}`}
        action={<Link href="/train" className="inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-4 font-medium text-bg hover:bg-accent hover:text-accent-ink">{t.nav.train} <ArrowRight className="size-4" /></Link>}
      />
      {user.is_guest && <GuestBanner />}
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
        {stats.map(([k, v]) => (
          <div key={k as string} className="bg-elev p-5">
            <div className="label">{k}</div>
            <div className="mt-3 font-mono text-4xl font-semibold tabular-nums">{v}</div>
          </div>
        ))}
      </div>

      {o.total === 0 && o.skills.length === 0 ? (
        <Card className="mt-6 p-8 text-center text-ink-2">{t.dash.noData}</Card>
      ) : (
        <>
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            <Card className="p-5">
              <div className="label mb-4">{t.dash.progress}</div>
              {o.timeline.length ? <ProgressChart data={o.timeline} /> : <div className="py-16 text-center text-sm text-ink-3">{t.common.empty}</div>}
            </Card>
            <Card className="p-5">
              <div className="label mb-4">{t.dash.level}</div>
              <div className="space-y-4">
                {o.levels.map((l) => (
                  <div key={l.module} className="flex items-center justify-between gap-3">
                    <span>{l.module === "sales" ? t.train.sales : t.train.interview}</span>
                    <span className="flex items-center gap-2"><span className="label">{levelName(l.avg)}</span><ScoreBadge score={l.avg} size="sm" /></span>
                  </div>
                ))}
              </div>
              <div className="label mb-3 mt-8">{t.dash.weak}</div>
              {weak.length ? (
                <ul className="space-y-2 text-sm">
                  {weak.map((s) => (
                    <li key={s.module + s.skill} className="flex items-center justify-between gap-2">
                      <span className="truncate">{s.skill}</span>
                      <ScoreBadge score={s.avg} size="sm" />
                    </li>
                  ))}
                </ul>
              ) : <p className="text-sm text-ink-3">{t.review.none}</p>}
              {weak.length > 0 && <Link href="/review" className="mt-4 inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4">{t.nav.review} <ArrowRight className="size-3.5" /></Link>}
            </Card>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card className="p-5">
              <div className="label mb-4">{t.dash.bySkill}</div>
              <div className="space-y-4">
                {o.skills.slice(0, 10).map((s) => (
                  <ScoreBar key={s.module + s.skill} score={s.avg} label={`${s.skill}`} comment={undefined} />
                ))}
              </div>
            </Card>
            <Card className="p-5">
              <div className="label mb-4">{t.dash.recent}</div>
              <ul className="divide-y divide-line">
                {o.recent.map((r) => (
                  <li key={r.id}>
                    <Link href={`/session/${r.id}`} className="flex items-center justify-between gap-3 py-3 hover:text-accent">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{r.title}</span>
                        <span className="font-mono text-xs text-ink-3">{new Date(r.created_at).toLocaleDateString(locale === "uz" ? "uz-Latn-UZ" : "ru-RU")} · {r.source}</span>
                      </span>
                      {r.score != null ? <ScoreBadge score={r.score} size="sm" /> : <span className="label">{t.history.status[r.status as "active" | "finished"]}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}
    </>
  );
}
