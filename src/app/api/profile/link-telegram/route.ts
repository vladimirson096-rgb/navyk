import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { db } from "@/lib/server/db";
import { env } from "@/lib/server/env";
import { authed, err } from "@/lib/server/http";

export const POST = authed(async (_req, user) => {
  if (!env.TELEGRAM_BOT_USERNAME) return err("Бот не настроен", 503);
  const token = nanoid(24).replace(/[^A-Za-z0-9_-]/g, "");
  await db()`insert into link_tokens (token, user_id) values (${token}, ${user.id})`;
  return NextResponse.json({ url: `https://t.me/${env.TELEGRAM_BOT_USERNAME}?start=link_${token}` });
});
