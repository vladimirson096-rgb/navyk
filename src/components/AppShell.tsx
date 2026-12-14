"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { BookOpen, FileText, History, LayoutDashboard, LogOut, Map, Menu, Play, RotateCcw, User, X } from "lucide-react";
import { Logo } from "./Logo";
import { LangToggle, ThemeToggle } from "./PrefToggles";
import { useI18n } from "./I18nProvider";

export function AppShell({ userName, isGuest, children }: { userName: string; isGuest: boolean; children: React.ReactNode }) {
  const { t } = useI18n();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);

  const items = [
    { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard },
    { href: "/train", label: t.nav.train, icon: Play },
    { href: "/history", label: t.nav.history, icon: History },
    { href: "/review", label: t.nav.review, icon: RotateCcw },
    { href: "/plan", label: t.nav.plan, icon: Map },
    { href: "/scenarios", label: t.nav.scenarios, icon: FileText },
    { href: "/knowledge", label: t.nav.knowledge, icon: BookOpen },
    { href: "/profile", label: t.nav.profile, icon: User },
  ];

  const nav = (
    <nav className="flex flex-col gap-0.5">
      {items.map(({ href, label, icon: Icon }) => {
        const active = path === href || path.startsWith(href + "/") || (href === "/train" && path.startsWith("/session"));
        return (
          <Link
            key={href}
            href={href}
            className={clsx(
              "group flex items-center gap-3 rounded-xl px-3 py-2 text-[15px] transition-colors",
              active ? "bg-ink text-bg" : "text-ink-2 hover:bg-sunk hover:text-ink",
            )}
          >
            <Icon className={clsx("size-[18px]", active ? "" : "text-ink-3 group-hover:text-ink")} />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  const foot = (
    <div className="mt-auto space-y-3 pt-6">
      <div className="flex items-center gap-2">
        <LangToggle />
        <ThemeToggle />
      </div>
      <div className="flex items-center justify-between gap-2 rounded-xl border border-line px-3 py-2">
        <div className="min-w-0">
          <div className="truncate text-sm font-medium">{userName}</div>
          {isGuest && <div className="label text-accent">guest</div>}
        </div>
        <form action="/api/auth/logout" method="post">
          <button className="grid size-8 place-items-center rounded-lg text-ink-3 hover:bg-sunk hover:text-ink" title={t.nav.logout} aria-label={t.nav.logout}>
            <LogOut className="size-4" />
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[248px_1fr]">
      <aside className="hidden md:flex sticky top-0 h-dvh flex-col border-r border-line px-4 py-5">
        <div className="mb-8 px-2"><Logo href="/dashboard" /></div>
        {nav}
        {foot}
      </aside>

      <div className="md:hidden sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-bg/90 px-4 backdrop-blur">
        <Logo href="/dashboard" />
        <button className="grid size-9 place-items-center rounded-xl hover:bg-sunk" onClick={() => setOpen(true)} aria-label="Menu">
          <Menu className="size-5" />
        </button>
      </div>
      {open && (
        <div className="md:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <div className="rise absolute right-0 top-0 flex h-full w-[82%] max-w-xs flex-col bg-bg px-4 py-4 border-l border-line">
            <div className="mb-6 flex items-center justify-between">
              <Logo href="/dashboard" />
              <button className="grid size-9 place-items-center rounded-xl hover:bg-sunk" onClick={() => setOpen(false)} aria-label="Close">
                <X className="size-5" />
              </button>
            </div>
            {nav}
            {foot}
          </div>
        </div>
      )}

      <main className="min-w-0 px-5 py-8 md:px-10 md:py-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
