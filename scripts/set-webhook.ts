import "dotenv/config";
import { setWebhook } from "../src/lib/server/bot";
import { env } from "../src/lib/server/env";

setWebhook().then((r) => {
  console.log(`Webhook → ${env.APP_URL}/api/telegram/webhook`, r);
  process.exit(0);
});
