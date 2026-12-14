import { db } from "./db";

/** Найти или создать пользователя по Telegram ID (используется ботом и виджетом входа). */
export async function upsertTelegramUser(tg: { id: number | string; username?: string; first_name?: string; last_name?: string; language_code?: string }) {
  const name = [tg.first_name, tg.last_name].filter(Boolean).join(" ") || tg.username || "Telegram";
  const locale = tg.language_code === "uz" ? "uz" : "ru";
  const rows = await db()<{ id: string }[]>`
    insert into users (telegram_id, telegram_username, name, locale)
    values (${String(tg.id)}, ${tg.username ?? null}, ${name}, ${locale})
    on conflict (telegram_id) do update set telegram_username = excluded.telegram_username
    returning id`;
  return rows[0].id;
}

/** Перенос данных одного аккаунта в другой (используется при привязке Telegram к веб-аккаунту). */
export async function mergeUsers(fromId: string, intoId: string) {
  if (fromId === intoId) return;
  const sql = db();
  await sql.begin(async (tx) => {
    await tx`update trainings set user_id = ${intoId} where user_id = ${fromId}`;
    await tx`update scenarios set user_id = ${intoId} where user_id = ${fromId}`;
    await tx`update vacancies set user_id = ${intoId} where user_id = ${fromId}`;
    await tx`update learning_plans set user_id = ${intoId} where user_id = ${fromId}`;
    await tx`update intake_links set user_id = ${intoId} where user_id = ${fromId}`;
    await tx`insert into skill_stats (user_id, module, skill, attempts, total_score, last_score)
      select ${intoId}, module, skill, attempts, total_score, last_score from skill_stats where user_id = ${fromId}
      on conflict (user_id, module, skill) do update set attempts = skill_stats.attempts + excluded.attempts,
        total_score = skill_stats.total_score + excluded.total_score, last_score = excluded.last_score, updated_at = now()`;
    await tx`delete from tg_states where user_id = ${fromId}`;
    await tx`delete from users where id = ${fromId}`;
  });
}
