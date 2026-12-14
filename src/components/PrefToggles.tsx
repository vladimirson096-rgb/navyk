"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Moon, Sun } from "lucide-react";
import { useI18n } from "./I18nProvider";
import clsx from "clsx";

async function save(body: Record<string, string>) {
  await fetch("/api/prefs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
}

export function ThemeToggle() {
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-label={`${t.theme.light} / ${t.theme.dark}`}
      title={`${t.theme.light} / ${t.theme.dark}`}
      className="grid size-9 place-items-center rounded-xl text-ink-2 hover:bg-sunk hover:text-ink"
      onClick={() => {
        const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        save({ theme: next });
      }}
    >
      <Sun className="size-[18px] hidden dark:block" />
      <Moon className="size-[18px] dark:hidden" />
    </button>
  );
}

export function LangToggle() {
  const { locale } = useI18n();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className={clsx("flex rounded-xl border border-line p-0.5 font-mono text-xs", pending && "opacity-60")}>
      {(["ru", "uz"] as const).map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={locale === l}
          onClick={() => start(async () => { await save({ lang: l }); router.refresh(); })}
          className={clsx("rounded-[9px] px-2 py-1 uppercase", locale === l ? "bg-ink text-bg" : "text-ink-3 hover:text-ink")}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
