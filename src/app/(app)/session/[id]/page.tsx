import { notFound } from "next/navigation";
import { requireUser } from "@/lib/server/auth";
import { getTraining, EngineError } from "@/lib/server/engine";
import { Session } from "@/components/Session";

export const metadata = { title: "Тренировка" };

export default async function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  try {
    const view = await getTraining(id, user.id);
    return <Session initial={view} />;
  } catch (e) {
    if (e instanceof EngineError && e.status === 404) notFound();
    throw e;
  }
}
