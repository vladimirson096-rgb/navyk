import { requireUser } from "@/lib/server/auth";
import { AppShell } from "@/components/AppShell";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <AppShell userName={user.name || user.email || (user.telegram_username ? `@${user.telegram_username}` : "Guest")} isGuest={user.is_guest}>
      {children}
    </AppShell>
  );
}
