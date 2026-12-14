"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ErrorNote } from "./ui";
import { api } from "@/lib/client";
import { useI18n } from "./I18nProvider";

export function PlanButton({ label }: { label: string }) {
  const router = useRouter();
  const { locale } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="space-y-2">
      <Button loading={busy} onClick={async () => {
        setBusy(true);
        setError("");
        try {
          await api("/api/plan", { locale });
          router.refresh();
        } catch (e) {
          setError((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}>{label}</Button>
      <ErrorNote>{error}</ErrorNote>
    </div>
  );
}
