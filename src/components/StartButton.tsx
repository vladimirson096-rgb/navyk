"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ErrorNote } from "./ui";
import { api } from "@/lib/client";
import { useI18n } from "./I18nProvider";

/** Кнопка, которая POST-ит на endpoint и открывает созданную тренировку. */
export function StartButton({ url, body, label, variant = "primary" }: { url: string; body: Record<string, unknown>; label: string; variant?: "primary" | "outline" }) {
  const router = useRouter();
  const { locale } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="space-y-2">
      <Button variant={variant} loading={busy} onClick={async () => {
        setBusy(true);
        setError("");
        try {
          const v = await api<{ id: string }>(url, { locale, ...body });
          router.push(`/session/${v.id}`);
        } catch (e) {
          setError((e as Error).message);
          setBusy(false);
        }
      }}>{label}</Button>
      <ErrorNote>{error}</ErrorNote>
    </div>
  );
}
