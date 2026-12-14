import { requireUser } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { getDict } from "@/lib/i18n";
import { getPrefs } from "@/lib/server/prefs";
import { PageHead } from "@/components/ui";
import { TrainSetup, type SetupPreset } from "@/components/TrainSetup";

export const metadata = { title: "Тренировка" };

export default async function TrainPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser();
  const t = getDict((await getPrefs()).locale);
  const sp = await searchParams;
  const scenarios = await db()<{ id: string; title: string; module: "sales" | "interview" }[]>`
    select id, title, module from scenarios where user_id = ${user.id} order by created_at desc`;
  const preset: SetupPreset = {
    tab: sp.tab === "interview" || sp.tab === "vacancy" || sp.tab === "sales" ? sp.tab : undefined,
    methodology: sp.methodology,
    salesFormat: sp.format,
    interviewFormat: sp.format,
    direction: sp.direction,
    spec: sp.spec,
    skills: sp.skills ? sp.skills.split(",").filter(Boolean) : undefined,
    scenarioId: sp.scenario,
    customTopic: sp.topic,
  };
  return (
    <>
      <PageHead title={t.train.title} />
      <TrainSetup scenarios={scenarios} preset={preset} />
    </>
  );
}
