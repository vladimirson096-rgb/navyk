"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Send } from "lucide-react";
import { Button, Chips, ErrorNote, Field } from "./ui";
import { useI18n } from "./I18nProvider";
import { api } from "@/lib/client";
import { INTERVIEW_FORMATS, type InterviewFormat } from "@/lib/catalog";

export function IntakeStart({ code, tgUrl }: { code: string; tgUrl: string | null }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [format, setFormat] = useState<InterviewFormat>("free");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="space-y-6">
      <Field label={t.train.format}>
        <Chips options={INTERVIEW_FORMATS.map((f) => ({ value: f.key, label: f.label[locale] }))} value={format} onChange={setFormat} />
      </Field>
      <ErrorNote>{error}</ErrorNote>
      <div className="flex flex-wrap gap-3">
        <Button size="lg" loading={busy} onClick={async () => {
          setBusy(true);
          setError("");
          try {
            const r = await api<{ id: string }>(`/api/intake/${code}/start`, { format, locale });
            router.push(`/session/${r.id}`);
          } catch (e) {
            setError((e as Error).message);
            setBusy(false);
          }
        }}>{t.intake.startWeb}</Button>
        {tgUrl && (
          <a href={tgUrl} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-xl border border-line-strong bg-elev px-6 font-medium hover:border-ink">
            <Send className="size-4" /> {t.intake.startTg}
          </a>
        )}
      </div>
    </div>
  );
}
