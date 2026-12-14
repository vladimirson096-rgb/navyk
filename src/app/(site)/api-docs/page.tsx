import { env } from "@/lib/server/env";

export const metadata = { title: "API для конструктора резюме" };

export default function ApiDocs() {
  const base = env.APP_URL;
  const req = `curl -X POST ${base}/api/v1/intake \\
  -H "Authorization: Bearer <API_KEY>" \\
  -H "Content-Type: application/json" \\
  -d '{
    "position": "Frontend-разработчик (React)",
    "match_percent": 64,
    "missing_skills": ["TypeScript", "Тестирование", "Производительность"],
    "vacancy_description": "Мы ищем frontend-разработчика…",
    "candidate_name": "Алишер",
    "locale": "ru"
  }'`;
  const res = `HTTP/1.1 201 Created
{
  "code": "k7m2xq9p",
  "web_url": "${base}/s/k7m2xq9p",
  "telegram_url": "https://t.me/${env.TELEGRAM_BOT_USERNAME || "<bot>"}?start=i_k7m2xq9p",
  "expires_at": "2027-01-13T10:00:00.000Z"
}`;
  const fields: [string, string, string][] = [
    ["position", "string, 2–200", "Должность, на которую претендует кандидат (обязательно)"],
    ["missing_skills", "string[], 1–20", "Недостающие навыки — по ним строится тренировка (обязательно)"],
    ["match_percent", "number 0–100", "Процент совпадения резюме с вакансией"],
    ["vacancy_description", "string ≤ 8000", "Текст вакансии — AI учитывает требования"],
    ["candidate_name", "string ≤ 100", "Имя для гостевого профиля"],
    ["locale", "\"ru\" | \"uz\"", "Язык тренировки (по умолчанию ru)"],
  ];
  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <div className="label mb-3">REST API · v1</div>
      <h1 className="text-3xl font-semibold tracking-tight">Интеграция с конструктором резюме</h1>
      <p className="mt-4 leading-relaxed text-ink-2">
        Конструктор резюме отправляет результат сравнения резюме с вакансией и получает короткую персональную ссылку. По ней пользователь сразу начинает тренировку по своим пробелам — на сайте (без регистрации, гостевой профиль можно сохранить позже) или в Telegram-боте.
      </p>
      <h2 className="mt-10 text-xl font-semibold"><span className="font-mono text-accent">POST</span> /api/v1/intake</h2>
      <p className="mt-2 text-sm text-ink-2">Авторизация: <code className="font-mono">Authorization: Bearer &lt;key&gt;</code> или <code className="font-mono">X-API-Key</code>. Ключи выдаёт администратор (переменная <code className="font-mono">INTAKE_API_KEYS</code>). CORS открыт.</p>
      <div className="mt-6 overflow-hidden rounded-2xl border border-line">
        <table className="w-full text-sm">
          <thead className="bg-sunk text-left"><tr><th className="px-4 py-2.5 font-medium">Поле</th><th className="px-4 py-2.5 font-medium">Тип</th><th className="px-4 py-2.5 font-medium">Описание</th></tr></thead>
          <tbody className="divide-y divide-line">
            {fields.map(([f, ty, d]) => (
              <tr key={f}><td className="px-4 py-2.5 font-mono">{f}</td><td className="px-4 py-2.5 font-mono text-ink-3">{ty}</td><td className="px-4 py-2.5 text-ink-2">{d}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3 className="label mb-2 mt-8">Запрос</h3>
      <pre className="overflow-x-auto rounded-2xl bg-ink p-5 font-mono text-[13px] leading-relaxed text-bg">{req}</pre>
      <h3 className="label mb-2 mt-6">Ответ</h3>
      <pre className="overflow-x-auto rounded-2xl bg-sunk p-5 font-mono text-[13px] leading-relaxed">{res}</pre>
      <h3 className="label mb-2 mt-6">Ошибки</h3>
      <ul className="space-y-1 text-sm text-ink-2">
        <li><span className="font-mono">401</span> — неверный ключ</li>
        <li><span className="font-mono">422</span> — ошибка валидации, в <span className="font-mono">details</span> — список полей</li>
        <li><span className="font-mono">503</span> — API не настроено на сервере</li>
      </ul>
      <p className="mt-6 text-sm text-ink-3">Ссылка действует 30 дней и может использоваться многократно.</p>
    </div>
  );
}
