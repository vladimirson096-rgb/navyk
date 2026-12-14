import Link from "next/link";
import { requireUser } from "@/lib/server/auth";
import { getPrefs } from "@/lib/server/prefs";
import { getDict } from "@/lib/i18n";
import { weakSpots } from "@/lib/server/stats";
import { Card, PageHead, ScoreBadge } from "@/components/ui";
import { StartButton } from "@/components/StartButton";

export const metadata = { title: "Работа над ошибками" };

export default async function Review() {
  const user = await requireUser();
  const { locale } = await getPrefs();
  const t = getDict(locale);
  const w = await weakSpots(user.id);
  const mods = (["sales", "interview"] as const).filter((m) => w.skills.some((s) => s.module === m) || w.items.some((i) => i.module === m));
  return (
    <>
      <PageHead title={t.review.title} lead={t.review.lead} />
      {mods.length === 0 ? (
        <Card className="p-8 text-center text-ink-2">{t.review.none}</Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {mods.map((m) => (
            <Card key={m} className="flex flex-col p-5">
              <div className="label">{m === "sales" ? t.train.sales : t.train.interview}</div>
              <ul className="mt-4 flex-1 space-y-2">
                {w.skills.filter((s) => s.module === m).map((s) => (
                  <li key={s.skill} className="flex items-center justify-between gap-3 text-sm">
                    <span>{s.skill} <span className="font-mono text-xs text-ink-3">×{s.attempts}</span></span>
                    <ScoreBadge score={s.avg} size="sm" />
                  </li>
                ))}
              </ul>
              <div className="mt-5"><StartButton url="/api/review" body={{ module: m }} label={t.review.start} /></div>
            </Card>
          ))}
        </div>
      )}
      {w.items.length > 0 && (
        <>
          <h2 className="mb-4 mt-10 text-xl font-semibold">{t.review.lowItems}</h2>
          <Card className="divide-y divide-line">
            {w.items.map((i, k) => (
              <Link key={k} href={`/session/${i.training_id}`} className="flex items-start justify-between gap-4 px-5 py-4 hover:bg-sunk/60">
                <span className="min-w-0">
                  <span className="label">{i.skill ?? i.title}</span>
                  <span className="mt-1 line-clamp-2 block text-sm text-ink-2">{i.task}</span>
                </span>
                <ScoreBadge score={i.score} size="sm" />
              </Link>
            ))}
          </Card>
        </>
      )}
    </>
  );
}
