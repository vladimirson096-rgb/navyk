import { getUser } from "@/lib/server/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { Logo } from "@/components/Logo";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser().catch(() => null);
  return (
    <>
      <SiteHeader authed={Boolean(user)} />
      <main>{children}</main>
      <footer className="mt-24 border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-ink-3">
          <Logo />
          <span className="font-mono text-xs">© {new Date().getFullYear()} Navyk</span>
        </div>
      </footer>
    </>
  );
}
