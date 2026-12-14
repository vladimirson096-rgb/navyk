import Link from "next/link";
import { ArrowRight, Send } from "lucide-react";
import { getPrefs } from "@/lib/server/prefs";
import { getDict } from "@/lib/i18n";
import { METHODOLOGIES } from "@/lib/catalog";
import { env } from "@/lib/server/env";

export default async function Landing() {
  const { locale } = await getPrefs();
  const t = getDict(locale);
  const ru = locale === "ru";
  const features = [
    [t.landing.f1t, t.landing.f1d],
    [t.landing.f2t, t.landing.f2d],
    [t.landing.f3t, t.landing.f3d],
    [t.landing.f4t, t.landing.f4d],
  ];

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="grid-paper absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-5 py-16 md:py-24 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div>
            <div className="label mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-elev px-3 py-1">
              <span className="size-1.5 rounded-full bg-accent" />
              {t.landing.kicker}
            </div>
            <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight md:text-6xl text-balance">{t.landing.title}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2">{t.landing.lead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/train" className="inline-flex h-12 items-center gap-2 rounded-xl bg-ink px-6 font-medium text-bg hover:bg-accent hover:text-accent-ink">
                {t.landing.ctaStart} <ArrowRight className="size-4" />
              </Link>
              <Link href="/knowledge" className="inline-flex h-12 items-center rounded-xl border border-line-strong bg-elev px-6 font-medium hover:border-ink">
                {t.landing.ctaKnowledge}
              </Link>
            </div>
          </div>

          {/* Иллюстрация реального экрана тренировки */}
          <div className="relative">
            <div className="rotate-[-1.2deg] rounded-2xl border border-line bg-elev p-5 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)]">
              <div className="flex items-center justify-between">
                <span className="label">PAS · {ru ? "Диалог с клиентом" : "Mijoz bilan muloqot"}</span>
                <span className="font-mono text-xs text-ink-3">2 / 5</span>
              </div>
              <div className="mt-4 rounded-xl bg-sunk p-3.5 text-[15px]">
                <div className="label mb-1 text-accent">{ru ? "Клиент · скептичный" : "Mijoz · shubhakor"}</div>
                {ru ? "У конкурентов дешевле на 20%. Почему я должен платить больше?" : "Raqobatchilarda 20% arzon. Nega ko‘proq to‘lashim kerak?"}
              </div>
              <div className="mt-3 ml-8 rounded-xl border border-line p-3.5 text-[15px] text-ink-2">
                {ru
                  ? "Понимаю. Давайте посчитаем, сколько вы теряете на простоях со старым оборудованием каждый месяц…"
                  : "Tushunaman. Keling, eski uskunadagi to‘xtalishlarda har oy qancha yo‘qotayotganingizni hisoblaylik…"}
              </div>
              <div className="mt-4 space-y-2.5 border-t border-line pt-4">
                {[
                  [ru ? "Problem — проблема" : "Problem — muammo", 88],
                  [ru ? "Agitate — усиление" : "Agitate — kuchaytirish", 74],
                  [ru ? "Solution — решение" : "Solution — yechim", 52],
                ].map(([k, v]) => (
                  <div key={k as string}>
                    <div className="flex justify-between text-sm"><span>{k}</span><span className="font-mono">{v}</span></div>
                    <div className="mt-1 h-1.5 rounded-full bg-sunk">
                      <div className={`h-full rounded-full ${Number(v) >= 80 ? "bg-good" : Number(v) >= 55 ? "bg-warn" : "bg-bad"}`} style={{ width: `${v}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute -bottom-5 -left-3 rotate-[2deg] rounded-xl bg-ink px-4 py-3 text-bg shadow-lg">
              <div className="font-mono text-3xl font-semibold leading-none">71<span className="text-base opacity-60">/100</span></div>
              <div className="label mt-1 !text-bg/60">{ru ? "Оценка ответа" : "Javob bahosi"}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2 lg:grid-cols-4">
          {features.map(([title, desc], i) => (
            <div key={title} className="bg-bg p-6">
              <div className="font-mono text-sm text-accent">0{i + 1}</div>
              <h3 className="mt-6 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5">
        <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{t.landing.methodsTitle}</h2>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {METHODOLOGIES.map((m) => (
            <Link key={m.key} href={`/knowledge/${m.key.toLowerCase()}`} className="group flex items-start gap-4 rounded-2xl border border-line bg-elev p-4 hover:border-ink">
              <span className="min-w-16 font-mono text-lg font-semibold">{m.key}</span>
              <span className="text-sm leading-snug text-ink-2 group-hover:text-ink">{m.title[locale]}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-6xl px-5">
        <div className="flex flex-col gap-6 rounded-3xl bg-ink p-8 text-bg md:flex-row md:items-center md:justify-between md:p-12">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold md:text-3xl">{t.landing.tgTitle}</h2>
            <p className="mt-3 leading-relaxed opacity-75">{t.landing.tgText}</p>
          </div>
          {env.TELEGRAM_BOT_USERNAME && (
            <a href={`https://t.me/${env.TELEGRAM_BOT_USERNAME}`} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 self-start rounded-xl bg-accent px-6 font-medium text-accent-ink hover:opacity-90 md:self-auto">
              <Send className="size-4" /> {t.landing.tgCta}
            </a>
          )}
        </div>
      </section>
    </>
  );
}
