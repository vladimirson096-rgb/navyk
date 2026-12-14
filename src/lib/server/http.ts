import { NextResponse } from "next/server";
import { AIError } from "./ai";
import { EngineError } from "./engine";
import { getUser, type User } from "./auth";

export function err(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function readJSON<T = Record<string, unknown>>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    return {} as T;
  }
}

/** Обёртка для API: требует сессию и превращает ошибки в понятные JSON-ответы. */
export function authed<C = unknown>(fn: (req: Request, user: User, ctx: C) => Promise<Response>) {
  return async (req: Request, ctx: C) => {
    try {
      const user = await getUser();
      if (!user) return err("unauthorized", 401);
      return await fn(req, user, ctx);
    } catch (e) {
      return toResponse(e);
    }
  };
}

export function toResponse(e: unknown) {
  if (e instanceof EngineError) return err(e.message, e.status);
  if (e instanceof AIError) return err(e.message, 503);
  console.error(e);
  return err("Внутренняя ошибка сервера", 500);
}
