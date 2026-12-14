import { requireUser } from "@/lib/server/auth";
import { getPrefs } from "@/lib/server/prefs";
import { getDict } from "@/lib/i18n";
import { db } from "@/lib/server/db";
import { PageHead } from "@/components/ui";
import { Scenarios } from "@/components/Scenarios";

export const metadata = { title: "Мои сценарии" };

export default async function Page() {
  const user = await requireUser();
  const t = getDict((await getPrefs()).locale);
  const rows = await db()<{ id: string; module: "sales" | "interview"; title: string; product: string; audience: string; description: string }[]>`
    select id, module, title, product, audience, description from scenarios where user_id = ${user.id} order by created_at desc`;
  return (
    <>
      <PageHead title={t.scenarios.title} lead={t.scenarios.lead} />
      <Scenarios initial={rows} />
    </>
  );
}
