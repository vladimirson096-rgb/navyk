"use client";
import Link from "next/link";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button, Card, Chips, ErrorNote, Field, Input, Textarea } from "./ui";
import { useI18n } from "./I18nProvider";
import { api } from "@/lib/client";

interface Sc { id: string; module: "sales" | "interview"; title: string; product: string; audience: string; description: string }

export function Scenarios({ initial }: { initial: Sc[] }) {
  const { t } = useI18n();
  const [list, setList] = useState(initial);
  const [form, setForm] = useState({ module: "sales" as "sales" | "interview", title: "", product: "", audience: "", description: "" });
  const [open, setOpen] = useState(initial.length === 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const row = await api<Sc>("/api/scenarios", form);
      setList([row, ...list]);
      setForm({ ...form, title: "", product: "", audience: "", description: "" });
      setOpen(false);
    } catch (er) {
      setError((er as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {!open && <Button onClick={() => setOpen(true)}>{t.scenarios.create}</Button>}
      {open && (
        <Card className="p-5 md:p-6">
          <form onSubmit={create} className="space-y-5">
            <Field label={t.scenarios.module}>
              <Chips options={[{ value: "sales", label: t.train.sales }, { value: "interview", label: t.train.interview }]} value={form.module} onChange={(v) => setForm({ ...form, module: v as "sales" | "interview" })} />
            </Field>
            <Field label={t.scenarios.titleField}><Input required minLength={2} maxLength={120} value={form.title} onChange={set("title")} /></Field>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label={t.scenarios.product}><Textarea rows={3} className="min-h-20" maxLength={500} value={form.product} onChange={set("product")} /></Field>
              <Field label={t.scenarios.audience}><Textarea rows={3} className="min-h-20" maxLength={500} value={form.audience} onChange={set("audience")} /></Field>
            </div>
            <Field label={t.scenarios.description}><Textarea rows={5} maxLength={4000} value={form.description} onChange={set("description")} /></Field>
            <ErrorNote>{error}</ErrorNote>
            <div className="flex gap-2">
              <Button type="submit" loading={busy}>{t.common.save}</Button>
              {list.length > 0 && <Button type="button" variant="ghost" onClick={() => setOpen(false)}>{t.common.cancel}</Button>}
            </div>
          </form>
        </Card>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((s) => (
          <Card key={s.id} className="flex flex-col p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="label">{s.module === "sales" ? t.train.sales : t.train.interview}</div>
                <div className="mt-1 text-lg font-semibold">{s.title}</div>
              </div>
              <button className="grid size-8 place-items-center rounded-lg text-ink-3 hover:bg-bad-soft hover:text-bad" aria-label={t.common.delete}
                onClick={async () => { await api(`/api/scenarios/${s.id}`, undefined, "DELETE"); setList(list.filter((x) => x.id !== s.id)); }}>
                <Trash2 className="size-4" />
              </button>
            </div>
            {s.product && <p className="mt-2 text-sm"><span className="text-ink-3">{t.scenarios.product}: </span>{s.product}</p>}
            {s.audience && <p className="mt-1 text-sm"><span className="text-ink-3">{t.scenarios.audience}: </span>{s.audience}</p>}
            <div className="mt-auto pt-4">
              <Link href={`/train?tab=${s.module}&scenario=${s.id}`} className="inline-flex h-9 items-center rounded-xl bg-ink px-4 text-sm font-medium text-bg hover:bg-accent hover:text-accent-ink">{t.scenarios.useIt}</Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
