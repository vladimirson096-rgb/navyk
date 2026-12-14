"use client";
import Link from "next/link";
import { Logo } from "./Logo";
import { LangToggle, ThemeToggle } from "./PrefToggles";
import { useI18n } from "./I18nProvider";

export function SiteHeader({ authed }: { authed: boolean }) {
  const { t } = useI18n();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-5">
        <Logo />
        <nav className="ml-6 hidden md:flex items-center gap-1 text-sm text-ink-2">
          <Link className="rounded-lg px-3 py-1.5 hover:text-ink hover:bg-sunk" href="/knowledge">{t.nav.knowledge}</Link>
          <Link className="rounded-lg px-3 py-1.5 hover:text-ink hover:bg-sunk" href="/api-docs">{t.nav.apiDocs}</Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <LangToggle />
          <ThemeToggle />
          {authed ? (
            <Link href="/dashboard" className="ml-1 rounded-xl bg-ink px-4 py-2 text-sm font-medium text-bg hover:bg-accent hover:text-accent-ink">
              {t.nav.dashboard}
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden sm:block rounded-xl px-3 py-2 text-sm hover:bg-sunk">{t.nav.login}</Link>
              <Link href="/register" className="rounded-xl bg-ink px-4 py-2 text-sm font-medium text-bg hover:bg-accent hover:text-accent-ink">
                {t.nav.register}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
