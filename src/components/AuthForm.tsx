"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button, Card, ErrorNote, Field, Input } from "./ui";
import { useI18n } from "./I18nProvider";
import { TelegramLogin } from "./TelegramLogin";
import { api } from "@/lib/client";

export function AuthForm({ mode, tgBot, appUrl }: { mode: "login" | "register"; tgBot: string; appUrl: string }) {
  const { t } = useI18n();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/dashboard";
  const [err, setErr] = useState(params.get("error") === "tg" ? "Telegram: auth failed" : "");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setLoading(true);
    setErr("");
    try {
      await api(`/api/auth/${mode}`, Object.fromEntries(fd));
      router.push(next);
      router.refresh();
    } catch (er) {
      const m = (er as Error).message;
      setErr(m === "invalid" ? t.auth.invalid : m === "exists" ? t.auth.exists : m === "weak" ? t.auth.weak : m);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">{mode === "login" ? t.auth.loginTitle : t.auth.registerTitle}</h1>
      <Card className="mt-8 p-6">
        <form onSubmit={submit} className="space-y-4">
          {mode === "register" && (
            <Field label={t.auth.name}>
              <Input name="name" autoComplete="name" maxLength={80} />
            </Field>
          )}
          <Field label={t.auth.email}>
            <Input name="email" type="email" required autoComplete="email" />
          </Field>
          <Field label={t.auth.password}>
            <Input name="password" type="password" required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} />
          </Field>
          <ErrorNote>{err}</ErrorNote>
          <Button type="submit" className="w-full" size="lg" loading={loading}>
            {mode === "login" ? t.auth.submitLogin : t.auth.submitRegister}
          </Button>
        </form>
        <div className="my-6 flex items-center gap-3 text-xs text-ink-3">
          <span className="h-px flex-1 bg-line" />
          {t.auth.or}
          <span className="h-px flex-1 bg-line" />
        </div>
        {tgBot ? (
          <TelegramLogin bot={tgBot} authUrl={`${appUrl}/api/auth/telegram?next=${encodeURIComponent(next)}`} />
        ) : (
          <p className="text-center text-sm text-ink-3">{t.auth.tgNotConfigured}</p>
        )}
      </Card>
      <p className="mt-6 text-center text-sm text-ink-2">
        {mode === "login" ? t.auth.noAccount : t.auth.haveAccount}{" "}
        <Link className="font-medium text-ink underline underline-offset-4" href={mode === "login" ? "/register" : "/login"}>
          {mode === "login" ? t.nav.register : t.nav.login}
        </Link>
      </p>
    </div>
  );
}
