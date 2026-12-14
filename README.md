# Navyk — AI-тренажёр продаж и собеседований

Веб-приложение + Telegram-бот для тренировки продаж (12 методик) и подготовки к собеседованиям (5 форматов). Ответы оцениваются AI по 100-балльной шкале с критериями, проверкой методики и улучшенным вариантом.

**Стек:** Next.js 15 (App Router, TypeScript) · Tailwind CSS 4 · Neon Postgres · Gemini (основной AI) + Groq (резерв и распознавание речи Whisper) · Telegram Bot API (webhook) · Vercel.

## Возможности

| Модуль | Что есть |
|---|---|
| Продажи | PAS, AIDA, BAB, 4P, 4U, FAB, ACCA, PASTOR, QUEST, SLAP, STAR, HSO · 12 сфер + своя · характер клиента (скептичный, агрессивный, сомневающийся, заинтересованный) · форматы: диалог с клиентом, возражения, продающий текст, презентация · проверка каждого шага методики |
| Собеседования | 8 направлений, 15 специализаций, выбор навыков, своя тема · форматы: свободный ответ, тест, симуляция с уточняющими вопросами, кейс, поиск ошибок · подготовка по тексту вакансии |
| Общее | Оценка 0–100 по фиксированным критериям · сильные/слабые стороны · улучшенный ответ · подсказки · голосовые ответы · адаптивная сложность · режим экзамена (серверный таймер, без подсказок, оценки в конце) · история · дашборд с графиками · работа над ошибками · AI-план обучения · база знаний · свои сценарии · светлая/тёмная тема · RU/UZ |
| Telegram | Управление только кнопками · подсказка, следующий вопрос, выбор навыка, своя тема, завершение с итогами · голосовые · общий прогресс с сайтом |
| API | `POST /api/v1/intake` для конструктора резюме → короткая ссылка на сайт и бота (документация: `/api-docs`) |

## Архитектура

```
src/
  app/
    (site)/        публичные страницы: лендинг, вход, база знаний, /s/[code], /api-docs
    (app)/         личный кабинет: dashboard, train, session/[id], history, review, plan, scenarios, profile
    api/           REST-эндпоинты (auth, trainings, stt, vacancies, scenarios, plan, review, telegram, v1/intake)
  lib/
    catalog.ts     методики, сферы, характеры, направления, форматы (RU/UZ)
    knowledge.ts   статьи базы знаний
    server/
      engine.ts    движок тренировок (общий для сайта и бота)
      prompts.ts   промпты и критерии оценки
      ai.ts        Gemini → Groq fallback, Whisper STT
      bot.ts       Telegram-бот
db/schema.sql      схема БД (идемпотентная)
scripts/           миграция, polling-бот для локального запуска, установка webhook
```

**Как работает тренировка.** Каждое действие (ответ, подсказка, следующий вопрос) — отдельный запрос. Вся лента тренировки хранится в таблице `messages`, и в каждый промпт передаётся стенограмма — так AI держит контекст, характер клиента и не повторяет вопросы. Итоговый балл ответа — среднее по критериям, а не «на глаз». Тесты проверяются детерминированно, без AI. Скрытые ключи (правильный вариант, список ошибок в задании «найди ошибку») не отправляются в браузер.

**База данных:** `users`, `trainings`, `messages`, `skill_stats` (основа адаптивной сложности и слабых тем), `scenarios`, `vacancies`, `learning_plans`, `intake_links`, `link_tokens`, `tg_states`, `tg_updates`.

## Локальный запуск

```bash
npm install
cp .env.example .env      # заполните DATABASE_URL, AUTH_SECRET и хотя бы один AI-ключ
npm run db:migrate
npm run dev               # http://localhost:3000
npm run bot:polling       # в отдельном терминале — бот без публичного URL
```

Бесплатные ключи: Gemini — [aistudio.google.com/apikey](https://aistudio.google.com/apikey), Groq — [console.groq.com/keys](https://console.groq.com/keys). Для распознавания речи нужен Groq (или Gemini как запасной вариант).

## Деплой на Vercel

1. **База:** создайте проект в [Neon](https://neon.tech) (бесплатный план) и скопируйте pooled connection string.
2. **Бот:** создайте бота в [@BotFather](https://t.me/BotFather), сохраните токен и username.
3. **Vercel → Import** этого репозитория. В *Settings → Environment Variables* добавьте переменные из `.env.example` (`APP_URL` = ваш домен, например `https://navyk.vercel.app`).
4. Deploy. Миграция БД запускается автоматически при сборке (`vercel-build`).
5. Установите webhook: откройте `https://<домен>/api/telegram/setup?secret=<ADMIN_SECRET>`.
6. Для входа через Telegram на сайте: в @BotFather → `/setdomain` → укажите домен сайта.

Регион функций — `fra1` (ближе к Neon eu-central-1); при другом регионе Neon поменяйте его в `vercel.json`.

## Интеграция с конструктором резюме

```bash
curl -X POST https://<домен>/api/v1/intake \
  -H "Authorization: Bearer <ключ из INTAKE_API_KEYS>" \
  -H "Content-Type: application/json" \
  -d '{"position":"Frontend-разработчик","match_percent":64,"missing_skills":["TypeScript","Тестирование"],"vacancy_description":"…"}'
```

Ответ: `{ code, web_url, telegram_url, expires_at }`. По `web_url` пользователь сразу начинает тренировку (создаётся гостевой профиль, который можно сохранить email-ом), по `telegram_url` — в боте.
