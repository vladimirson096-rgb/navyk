import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/server/db";
import { authed, err, readJSON } from "@/lib/server/http";

const schema = z.object({
  module: z.enum(["sales", "interview"]),
  title: z.string().trim().min(2).max(120),
  product: z.string().trim().max(500).default(""),
  audience: z.string().trim().max(500).default(""),
  description: z.string().trim().max(4000).default(""),
});

export const GET = authed(async (_req, user) => {
  const rows = await db()`select * from scenarios where user_id = ${user.id} order by created_at desc`;
  return NextResponse.json(rows);
});

export const POST = authed(async (req, user) => {
  const p = schema.safeParse(await readJSON(req));
  if (!p.success) return err("Заполните название сценария");
  const s = p.data;
  const [row] = await db()`insert into scenarios (user_id, module, title, product, audience, description)
    values (${user.id}, ${s.module}, ${s.title}, ${s.product}, ${s.audience}, ${s.description}) returning *`;
  return NextResponse.json(row);
});
