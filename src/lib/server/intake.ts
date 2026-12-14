import { customAlphabet } from "nanoid";
import { z } from "zod";
import { db } from "./db";
import { env } from "./env";
import type { IntakePayload } from "../types";

export const intakeSchema = z.object({
  position: z.string().trim().min(2).max(200),
  match_percent: z.number().min(0).max(100).optional(),
  missing_skills: z.array(z.string().trim().min(1).max(100)).min(1).max(20),
  vacancy_description: z.string().trim().max(8000).optional(),
  candidate_name: z.string().trim().max(100).optional(),
  locale: z.enum(["ru", "uz"]).optional(),
});

const code = customAlphabet("23456789abcdefghjkmnpqrstuvwxyz", 8);

export function intakeUrls(c: string) {
  return {
    web_url: `${env.APP_URL}/s/${c}`,
    telegram_url: env.TELEGRAM_BOT_USERNAME ? `https://t.me/${env.TELEGRAM_BOT_USERNAME}?start=i_${c}` : null,
  };
}

export async function createIntake(payload: IntakePayload, client: string) {
  const c = code();
  const [row] = await db()<{ expires_at: Date }[]>`insert into intake_links (code, payload, client) values (${c}, ${db().json(JSON.parse(JSON.stringify(payload)))}, ${client}) returning expires_at`;
  return { code: c, ...intakeUrls(c), expires_at: row.expires_at.toISOString() };
}

export async function getIntake(c: string) {
  const [row] = await db()<{ code: string; payload: IntakePayload; user_id: string | null }[]>`
    select code, payload, user_id from intake_links where code = ${c} and expires_at > now()`;
  return row ?? null;
}
