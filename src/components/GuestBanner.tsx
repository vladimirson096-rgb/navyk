"use client";
import Link from "next/link";
import { useI18n } from "./I18nProvider";

export function GuestBanner() {
  const { t } = useI18n();
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/40 bg-accent-soft px-5 py-4">
      <div>
        <div className="font-semibold">{t.profile.guestTitle}</div>
        <div className="text-sm text-ink-2">{t.profile.guestText}</div>
      </div>
      <Link href="/register?next=/dashboard" className="rounded-xl bg-ink px-4 py-2 text-sm font-medium text-bg">{t.profile.upgrade}</Link>
    </div>
  );
}
