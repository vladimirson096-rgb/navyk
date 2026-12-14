import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getPrefs } from "@/lib/server/prefs";
import { getDict } from "@/lib/i18n";
import { METHODOLOGIES } from "@/lib/catalog";
import { GUIDES, METHOD_ARTICLES } from "@/lib/knowledge";

export default async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { locale } = await getPrefs();
  const t = getDict(locale);
  const m = METHODOLOGIES.find((x) => x.key.toLowerCase() === slug);
  const g = GUIDES.find((x) => x.slug === slug);
  if (!m && !g) notFound();

  return (
    <article className="mx-auto max-w-3xl px-5 py-12">
      <Link href="/knowledge" className="inline-flex items-center gap-1.5 text-sm text-ink-3 hover:text-ink"><ArrowLeft className="size-4" /> {t.kb.title}</Link>
      {m && (() => {
        const a = METHOD_ARTICLES[m.key];
        return (
          <>
            <div className="mt-6 font-mono text-5xl font-semibold">{m.key}</div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">{m.title[locale]}</h1>
            <p className="mt-4 text-lg leading-relaxed text-ink-2">{a.intro[locale]}</p>
            <h2 className="label mb-4 mt-10">{t.kb.steps}</h2>
            <ol className="space-y-3">
              {m.steps.map((s, i) => (
                <li key={i} className="flex gap-4 rounded-2xl border border-line bg-elev p-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-ink font-mono text-sm font-semibold text-bg">{s.code}</span>
                  <span><span className="font-medium">{s.name[locale]}</span><span className="block text-sm text-ink-2">{s.hint[locale]}</span></span>
                </li>
              ))}
            </ol>
            <h2 className="label mb-2 mt-10">{t.kb.when}</h2>
            <p>{m.bestFor[locale]}</p>
            <h2 className="label mb-4 mt-10">{t.kb.example} · {a.example.product[locale]}</h2>
            <div className="rounded-2xl bg-sunk p-5">
              {a.example.parts.map((p, i) => (
                <p key={i} className="flex gap-3 py-1.5 leading-relaxed">
                  <span className="mt-0.5 shrink-0 rounded-md bg-elev px-1.5 font-mono text-xs leading-6 text-accent">{p.code}</span>
                  <span>{p.text[locale]}</span>
                </p>
              ))}
            </div>
            <h2 className="label mb-3 mt-10">{t.kb.mistakes}</h2>
            <ul className="space-y-2">{a.mistakes.map((x, i) => <li key={i} className="flex gap-2"><span className="text-bad">✕</span>{x[locale]}</li>)}</ul>
            <Link href={`/train?tab=sales&methodology=${m.key}`} className="mt-10 inline-flex h-11 items-center gap-2 rounded-xl bg-ink px-5 font-medium text-bg hover:bg-accent hover:text-accent-ink">{t.kb.practice} {m.key} <ArrowRight className="size-4" /></Link>
          </>
        );
      })()}
      {g && (
        <>
          <h1 className="mt-6 text-3xl font-semibold tracking-tight">{g.title[locale]}</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-2">{g.lead[locale]}</p>
          <div className="mt-8 space-y-4">
            {g.sections.map((s, i) => (
              <section key={i} className="rounded-2xl border border-line bg-elev p-5">
                <h2 className="font-semibold">{s.title[locale]}</h2>
                <p className="mt-2 leading-relaxed text-ink-2">{s.body[locale]}</p>
              </section>
            ))}
          </div>
          <Link href={g.slug === "objections" ? "/train?tab=sales&format=objections" : "/train?tab=interview"} className="mt-10 inline-flex h-11 items-center gap-2 rounded-xl bg-ink px-5 font-medium text-bg hover:bg-accent hover:text-accent-ink">{t.kb.practice} <ArrowRight className="size-4" /></Link>
        </>
      )}
    </article>
  );
}
