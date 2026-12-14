import "dotenv/config";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  if (process.argv.includes("--optional")) {
    console.warn("⚠ DATABASE_URL не задан — миграция пропущена");
    process.exit(0);
  }
  console.error("DATABASE_URL не задан");
  process.exit(1);
}
const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
const sql = postgres(url.replace(/([?&])channel_binding=[^&]*&?/, "$1").replace(/[?&]$/, ""), { ssl: local ? false : "require", max: 1, prepare: false });
const ddl = readFileSync(join(process.cwd(), "db", "schema.sql"), "utf8");
sql
  .unsafe(ddl)
  .then(() => console.log("✓ Схема БД применена"))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => sql.end());
