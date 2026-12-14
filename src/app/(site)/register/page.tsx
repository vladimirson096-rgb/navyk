import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { env } from "@/lib/server/env";
import { getUser } from "@/lib/server/auth";

export default async function Page() {
  const u = await getUser().catch(() => null);
  if (u && !u.is_guest) redirect("/dashboard");
  return (
    <Suspense>
      <AuthForm mode="register" tgBot={env.TELEGRAM_BOT_USERNAME} appUrl={env.APP_URL} />
    </Suspense>
  );
}
