import { NextResponse } from "next/server";
import { authed, err } from "@/lib/server/http";
import { transcribe } from "@/lib/server/ai";

export const maxDuration = 60;

export const POST = authed(async (req, user) => {
  const fd = await req.formData();
  const file = fd.get("audio");
  if (!(file instanceof Blob) || file.size < 500) return err("Пустая запись");
  if (file.size > 20 * 1024 * 1024) return err("Запись слишком длинная");
  const name = (file as File).name || "voice.webm";
  const text = await transcribe(file, name, user.locale);
  return NextResponse.json({ text });
});
