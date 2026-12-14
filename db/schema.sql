-- Navyk schema (идемпотентно: можно запускать повторно)
create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  password_hash text,
  name text,
  telegram_id bigint unique,
  telegram_username text,
  locale text not null default 'ru',
  theme text not null default 'light',
  is_guest boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists scenarios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  module text not null check (module in ('sales','interview')),
  title text not null,
  product text not null default '',
  audience text not null default '',
  description text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists scenarios_user_idx on scenarios(user_id);

create table if not exists vacancies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  title text,
  description text not null,
  analysis jsonb,
  created_at timestamptz not null default now()
);

create table if not exists trainings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  module text not null check (module in ('sales','interview')),
  config jsonb not null,
  title text not null,
  status text not null default 'active' check (status in ('active','finished')),
  source text not null default 'web',
  step int not null default 0,
  total int not null default 5,
  score int,
  summary jsonb,
  deadline timestamptz,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists trainings_user_idx on trainings(user_id, created_at desc);

-- Лента тренировки: задания, ответы, оценки, подсказки, реплики клиента
create table if not exists messages (
  id bigserial primary key,
  training_id uuid not null references trainings(id) on delete cascade,
  role text not null check (role in ('ai','user')),
  kind text not null,
  content text not null,
  data jsonb,
  item int not null default 0,
  score int,
  skill text,
  created_at timestamptz not null default now()
);
create index if not exists messages_training_idx on messages(training_id, id);

create table if not exists skill_stats (
  user_id uuid not null references users(id) on delete cascade,
  module text not null,
  skill text not null,
  attempts int not null default 0,
  total_score int not null default 0,
  last_score int,
  updated_at timestamptz not null default now(),
  primary key (user_id, module, skill)
);

create table if not exists learning_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  plan jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists intake_links (
  code text primary key,
  payload jsonb not null,
  client text,
  user_id uuid references users(id) on delete set null,
  uses int not null default 0,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '30 days'
);

create table if not exists link_tokens (
  token text primary key,
  user_id uuid not null references users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Состояние диалога бота (мастер выбора и активная тренировка)
create table if not exists tg_states (
  chat_id bigint primary key,
  user_id uuid not null references users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Дедупликация повторной доставки апдейтов Telegram
create table if not exists tg_updates (
  update_id bigint primary key,
  created_at timestamptz not null default now()
);
