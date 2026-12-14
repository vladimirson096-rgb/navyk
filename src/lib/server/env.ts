// Все секреты читаются только на сервере.
export const env = {
  DATABASE_URL: process.env.DATABASE_URL ?? "",
  AUTH_SECRET: process.env.AUTH_SECRET ?? "dev-insecure-secret-change-me-please-32chars",
  APP_URL: (process.env.APP_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")).replace(/\/$/, ""),
  GEMINI_API_KEY: process.env.GEMINI_API_KEY ?? "",
  GEMINI_MODEL: process.env.GEMINI_MODEL ?? "gemini-2.5-flash-lite",
  GEMINI_BASE_URL: (process.env.GEMINI_BASE_URL ?? "https://generativelanguage.googleapis.com").replace(/\/$/, ""),
  GROQ_BASE_URL: (process.env.GROQ_BASE_URL ?? "https://api.groq.com/openai/v1").replace(/\/$/, ""),
  GROQ_API_KEY: process.env.GROQ_API_KEY ?? "",
  GROQ_MODEL: process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile",
  GROQ_STT_MODEL: process.env.GROQ_STT_MODEL ?? "whisper-large-v3-turbo",
  TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN ?? "",
  TELEGRAM_BOT_USERNAME: (process.env.TELEGRAM_BOT_USERNAME ?? "").replace(/^@/, ""),
  TELEGRAM_WEBHOOK_SECRET: process.env.TELEGRAM_WEBHOOK_SECRET ?? "",
  INTAKE_API_KEYS: (process.env.INTAKE_API_KEYS ?? "").split(",").map((s) => s.trim()).filter(Boolean),
  ADMIN_SECRET: process.env.ADMIN_SECRET ?? "",
};

export const aiConfigured = () => Boolean(env.GEMINI_API_KEY || env.GROQ_API_KEY);
export const tgConfigured = () => Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_BOT_USERNAME);
