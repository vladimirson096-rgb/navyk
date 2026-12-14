import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { db } from "./db";
import { env } from "./env";
import type { Locale } from "../catalog";

export const SESSION_COOKIE = "navyk_session";
const key = () => new TextEncoder().encode(env.AUTH_SECRET);

export interface User {
  id: string;
  email: string | null;
  name: string | null;
  telegram_id: string | null;
  telegram_username: string | null;
  locale: Locale;
  theme: "light" | "dark";
  is_guest: boolean;
  created_at: string;
}

export async function hashPassword(p: string) {
  return bcrypt.hash(p, 10);
}
export async function verifyPassword(p: string, hash: string) {
  return bcrypt.compare(p, hash);
}

export async function signSession(userId: string) {
  return new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("90d")
    .sign(key());
}

export async function setSession(userId: string) {
  const token = await signSession(userId);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.APP_URL.startsWith("https"),
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function userIdFromToken(token?: string): Promise<string | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    return typeof payload.uid === "string" ? payload.uid : null;
  } catch {
    return null;
  }
}

export const getUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const uid = await userIdFromToken(token);
  if (!uid) return null;
  const rows = await db()<User[]>`
    select id, email, name, telegram_id::text, telegram_username, locale, theme, is_guest, created_at
    from users where id = ${uid}`;
  return rows[0] ?? null;
});

export async function requireUser(): Promise<User> {
  const u = await getUser();
  if (!u) redirect("/login");
  return u;
}

/** Проверка подписи Telegram Login Widget: https://core.telegram.org/widgets/login#checking-authorization */
export function verifyTelegramLogin(data: Record<string, string>): boolean {
  if (!env.TELEGRAM_BOT_TOKEN || !data.hash) return false;
  const { hash, ...rest } = data;
  const checkString = Object.keys(rest)
    .filter((k) => rest[k] !== undefined && rest[k] !== "")
    .sort()
    .map((k) => `${k}=${rest[k]}`)
    .join("\n");
  const secret = createHash("sha256").update(env.TELEGRAM_BOT_TOKEN).digest();
  const calc = createHmac("sha256", secret).update(checkString).digest("hex");
  const ok = calc.length === hash.length && timingSafeEqual(Buffer.from(calc), Buffer.from(hash));
  const fresh = Date.now() / 1000 - Number(rest.auth_date ?? 0) < 86400;
  return ok && fresh;
}

