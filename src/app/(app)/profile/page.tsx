import { requireUser } from "@/lib/server/auth";
import { getPrefs } from "@/lib/server/prefs";
import { getDict } from "@/lib/i18n";
import { tgConfigured } from "@/lib/server/env";
import { PageHead } from "@/components/ui";
import { Profile } from "@/components/Profile";

export const metadata = { title: "Профиль" };

export default async function Page() {
  const user = await requireUser();
  const t = getDict((await getPrefs()).locale);
  return (
    <>
      <PageHead title={t.profile.title} />
      <Profile user={user} botConfigured={tgConfigured()} />
    </>
  );
}
