import { after, NextResponse } from "next/server";
import { env } from "@/lib/server/env";
import { handleUpdate } from "@/lib/server/bot";

export const maxDuration = 60;

export async function POST(req: Request) {
  if (!env.TELEGRAM_BOT_TOKEN) return NextResponse.json({ ok: false }, { status: 503 });
  if (env.TELEGRAM_WEBHOOK_SECRET && req.headers.get("x-telegram-bot-api-secret-token") !== env.TELEGRAM_WEBHOOK_SECRET) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const update = await req.json().catch(() => null);
  if (!update?.update_id) return NextResponse.json({ ok: true });
  // отвечаем Telegram сразу, обработку (AI-вызовы) выполняем после ответа
  after(() => handleUpdate(update).catch((e) => console.error("[webhook]", e)));
  return NextResponse.json({ ok: true });
}
