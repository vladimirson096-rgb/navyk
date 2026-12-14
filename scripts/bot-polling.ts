// Локальный запуск бота без публичного URL: long polling вместо webhook.
import "dotenv/config";
import { env } from "../src/lib/server/env";
import { handleUpdate } from "../src/lib/server/bot";

const api = (m: string, p: Record<string, unknown>) =>
  fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${m}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(p),
  }).then((r) => r.json());

async function main() {
  if (!env.TELEGRAM_BOT_TOKEN) throw new Error("TELEGRAM_BOT_TOKEN не задан");
  await api("deleteWebhook", { drop_pending_updates: false });
  console.log("🤖 Бот запущен в режиме polling. Ctrl+C для остановки.");
  let offset = 0;
  for (;;) {
    try {
      const r = await api("getUpdates", { offset, timeout: 30, allowed_updates: ["message", "callback_query"] });
      for (const u of r.result ?? []) {
        offset = u.update_id + 1;
        await handleUpdate(u).catch((e) => console.error(e));
      }
    } catch (e) {
      console.error(e);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}
main();
