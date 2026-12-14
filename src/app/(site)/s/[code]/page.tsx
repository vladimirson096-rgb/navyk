import { getPrefs } from "@/lib/server/prefs";
import { getDict } from "@/lib/i18n";
import { getIntake, intakeUrls } from "@/lib/server/intake";
import { Card } from "@/components/ui";
import { IntakeStart } from "@/components/IntakeStart";

export const dynamic = "force-dynamic";

export default async function IntakePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const t = getDict((await getPrefs()).locale);
  const intake = /^[a-z0-9]{6,16}$/.test(code) ? await getIntake(code) : null;
  if (!intake) return <div className="mx-auto max-w-xl px-5 py-24 text-center text-lg text-ink-2">{t.intake.notFound}</div>;
  const p = intake.payload;
  const match = p.match_percent;
  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <div className="label mb-3">{t.intake.title}</div>
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{p.position}</h1>
      <Card className="mt-8 grid gap-6 p-6 md:grid-cols-[180px_1fr]">
        {match != null && (
          <div>
            <div className="label">{t.intake.match}</div>
            <div className="mt-2 font-mono text-5xl font-semibold tabular-nums">{Math.round(match)}<span className="text-xl opacity-50">%</span></div>
            <div className="mt-3 h-2 rounded-full bg-sunk"><div className="h-full rounded-full bg-accent" style={{ width: `${match}%` }} /></div>
          </div>
        )}
        <div>
          <div className="label mb-3">{t.intake.missing}</div>
          <div className="flex flex-wrap gap-2">
            {p.missing_skills.map((s) => <span key={s} className="rounded-lg border border-line-strong px-2.5 py-1 text-sm">{s}</span>)}
          </div>
        </div>
      </Card>
      <div className="mt-8"><IntakeStart code={code} tgUrl={intakeUrls(code).telegram_url} /></div>
    </div>
  );
}
