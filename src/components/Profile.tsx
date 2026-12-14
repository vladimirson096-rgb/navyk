"use client";
import { useState } from "react";
import { Send } from "lucide-react";
import { Button, Card, ErrorNote, Field, Input } from "./ui";
import { LangToggle, ThemeToggle } from "./PrefToggles";
import { useI18n } from "./I18nProvider";
import { GuestBanner } from "./GuestBanner";
import { api } from "@/lib/client";

export function Profile({ user, botConfigured }: { user: { name: string | null; email: string | null; telegram_username: string | null; telegram_id: string | null; is_guest: boolean }; botConfigured: boolean }) {
  const { t } = useI18n();
  const [name, setName] = useState(user.name ?? "");
  const [saved, setSaved] = useState(false);
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  return (
    <div className="space-y-6">
      {user.is_guest && <GuestBanner />}
      <Card className="p-5 md:p-6 space-y-5">
        <Field label={t.auth.name}>
          <div className="flex gap-2">
            <Input value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} maxLength={80} />
            <Button variant="outline" onClick={async () => { await api("/api/profile", { name }, "PATCH"); setSaved(true); }}>{saved ? "✓" : t.common.save}</Button>
          </div>
        </Field>
        {user.email && <Field label={t.auth.email}><div className="font-mono text-sm">{user.email}</div></Field>}
        <div className="flex flex-wrap gap-8">
          <Field label={t.profile.language}><LangToggle /></Field>
          <Field label={t.profile.theme}><ThemeToggle /></Field>
        </div>
      </Card>
      <Card className="p-5 md:p-6">
        <div className="label mb-3">{t.profile.telegram}</div>
        {user.telegram_id ? (
          <div className="flex items-center gap-2"><span className="size-2 rounded-full bg-good" />{t.profile.linked}{user.telegram_username ? ` · @${user.telegram_username}` : ""}</div>
        ) : botConfigured ? (
          <div className="space-y-3">
            {!link ? (
              <Button variant="outline" onClick={async () => {
                setError("");
                try { setLink((await api<{ url: string }>("/api/profile/link-telegram", {})).url); } catch (e) { setError((e as Error).message); }
              }}><Send className="size-4" /> {t.profile.linkTg}</Button>
            ) : (
              <>
                <a href={link} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-xl bg-accent px-4 font-medium text-accent-ink"><Send className="size-4" /> {t.landing.tgCta}</a>
                <p className="text-sm text-ink-2">{t.profile.linkHint}</p>
              </>
            )}
            <ErrorNote>{error}</ErrorNote>
          </div>
        ) : <p className="text-sm text-ink-3">{t.auth.tgNotConfigured}</p>}
      </Card>
    </div>
  );
}
