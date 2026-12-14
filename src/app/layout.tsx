import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getPrefs } from "@/lib/server/prefs";
import { getDict } from "@/lib/i18n";
import { I18nProvider } from "@/components/I18nProvider";

export const metadata: Metadata = {
  title: { default: "Navyk — тренажёр продаж и собеседований", template: "%s · Navyk" },
  description: "AI-тренажёр: 12 методик продаж, 5 форматов собеседования, оценка ответов, прогресс и Telegram-бот.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f0e8" },
    { media: "(prefers-color-scheme: dark)", color: "#121315" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, theme } = await getPrefs();
  return (
    <html lang={locale} data-theme={theme} suppressHydrationWarning>
      <body className="min-h-dvh">
        <I18nProvider dict={getDict(locale)} locale={locale}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
