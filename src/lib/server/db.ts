import postgres from "postgres";
import { env } from "./env";

type Sql = ReturnType<typeof postgres>;
declare global {
  // eslint-disable-next-line no-var
  var __navykSql: Sql | undefined;
}

/** Ленивое подключение: на Vercel один коннект на инстанс функции, локально — небольшой пул. */
export function db(): Sql {
  if (globalThis.__navykSql) return globalThis.__navykSql;
  if (!env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  const isLocal = /@(localhost|127\.0\.0\.1)[:/]/.test(env.DATABASE_URL);
  // postgres.js не понимает channel_binding из строки Neon — убираем параметр
  const url = env.DATABASE_URL.replace(/([?&])channel_binding=[^&]*&?/, "$1").replace(/[?&]$/, "");
  globalThis.__navykSql = postgres(url, {
    ssl: isLocal ? false : "require",
    max: process.env.VERCEL ? 1 : 5,
    idle_timeout: 20,
    connect_timeout: 15,
    prepare: false, // совместимо с пулером Neon (PgBouncer)
    transform: { undefined: null },
  });
  return globalThis.__navykSql;
}
