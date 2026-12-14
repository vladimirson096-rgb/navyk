import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { env } from "@/lib/server/env";
import { createIntake, intakeSchema } from "@/lib/server/intake";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-API-Key",
  "Access-Control-Max-Age": "86400",
};
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: cors });

export function OPTIONS() {
  return new Response(null, { status: 204, headers: cors });
}

/**
 * Приём данных из внешнего конструктора резюме.
 * Auth: Authorization: Bearer <key> или X-API-Key: <key> (ключи — в INTAKE_API_KEYS через запятую).
 */
export async function POST(req: Request) {
  if (!env.INTAKE_API_KEYS.length) return json({ error: "Intake API is not configured" }, 503);
  const key = req.headers.get("x-api-key") ?? req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!env.INTAKE_API_KEYS.includes(key)) return json({ error: "Invalid API key" }, 401);
  const body = await req.json().catch(() => null);
  const p = intakeSchema.safeParse(body);
  if (!p.success) return json({ error: "Validation failed", details: p.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) }, 422);
  try {
    const client = createHash("sha256").update(key).digest("hex").slice(0, 12);
    return json(await createIntake(p.data, client), 201);
  } catch (e) {
    console.error(e);
    return json({ error: "Internal error" }, 500);
  }
}
