import Link from "next/link";
import { getPrefs } from "@/lib/server/prefs";
import { getDict } from "@/lib/i18n";
import { METHODOLOGIES } from "@/lib/catalog";
import { GUIDES } from "@/lib/knowledge";
import { PageHead } from "@/components/ui";

export const metadata = { title: "База знаний" };

export default async function KB() {
  const { locale } = await getPrefs();
  const t = getDict(locale);
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <PageHead title={t.kb.title} lead={t.kb.lead} />
      <h2 className="label mb-4">{t.train.sales}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {METHODOLOGIES.map((m) => (
          <Link key={m.key} href={`/knowledge/${m.key.toLowerCase()}`} className="group rounded-2xl border border-line bg-elev p-5 hover:border-ink">
            <div className="font-mono text-2xl font-semibold">{m.key}</div>
            <div className="mt-2 font-medium">{m.title[locale]}</div>
            <div className="mt-2 text-sm text-ink-3">{m.bestFor[locale]}</div>
          </Link>
        ))}
      </div>
      <h2 className="label mb-4 mt-12">{t.train.interview}</h2>
      <div className="grid gap-3 md:grid-cols-3">
        {GUIDES.map((g) => (
          <Link key={g.slug} href={`/knowledge/${g.slug}`} className="rounded-2xl border border-line bg-elev p-5 hover:border-ink">
            <div className="font-semibold">{g.title[locale]}</div>
            <div className="mt-2 text-sm text-ink-3">{g.lead[locale]}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
