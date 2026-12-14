import { NextResponse } from "next/server";
import { env } from "@/lib/server/env";
import { setWebhook } from "@/lib/server/bot";

/** Установка webhook после деплоя: GET /api/telegram/setup?secret=ADMIN_SECRET */
export async function GET(req: Request) {
  const secret = new URL(req.url).searchParams.get("secret");
  if (!env.ADMIN_SECRET || secret !== env.ADMIN_SECRET) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (!env.TELEGRAM_BOT_TOKEN) return NextResponse.json({ error: "TELEGRAM_BOT_TOKEN не задан" }, { status: 503 });
  const r = await setWebhook();
  return NextResponse.json({ webhook: `${env.APP_URL}/api/telegram/webhook`, result: r });
}
