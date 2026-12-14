import { db } from "./db";

export interface Overview {
  total: number;
  avg: number | null;
  best: number | null;
  streak: number;
  timeline: { date: string; sales: number | null; interview: number | null }[];
  skills: { module: string; skill: string; avg: number; attempts: number; last: number | null }[];
  recent: { id: string; title: string; module: string; status: string; score: number | null; created_at: string; source: string }[];
  levels: { module: string; avg: number }[];
}

export async function overview(userId: string): Promise<Overview> {
  const sql = db();
  const [agg] = await sql<{ total: number; avg: number | null; best: number | null }[]>`
    select count(*)::int as total, round(avg(score))::int as avg, max(score)::int as best
    from trainings where user_id = ${userId} and status = 'finished' and score is not null`;
  const days = await sql<{ d: string }[]>`
    select distinct (m.created_at at time zone 'Asia/Tashkent')::date::text as d from messages m
    join trainings t on t.id = m.training_id where t.user_id = ${userId} and m.kind = 'answer'
    order by d desc limit 120`;
  let streak = 0;
  const today = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Tashkent" }));
  const set = new Set(days.map((x) => x.d));
  for (let i = 0; i < 120; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (set.has(key)) streak++;
    else if (i > 0) break;
  }
  const tl = await sql<{ d: string; module: string; avg: number }[]>`
    select (finished_at at time zone 'Asia/Tashkent')::date::text as d, module, round(avg(score))::int as avg
    from trainings where user_id = ${userId} and status = 'finished' and score is not null
    group by 1, 2 order by 1 desc limit 60`;
  const byDate = new Map<string, { date: string; sales: number | null; interview: number | null }>();
  for (const r of tl.reverse()) {
    const e = byDate.get(r.d) ?? { date: r.d, sales: null, interview: null };
    e[r.module as "sales" | "interview"] = r.avg;
    byDate.set(r.d, e);
  }
  const skills = await sql<Overview["skills"]>`
    select module, skill, round(total_score::numeric / greatest(attempts,1))::int as avg, attempts, last_score as last
    from skill_stats where user_id = ${userId} order by attempts desc, avg asc limit 40`;
  const recent = await sql<Overview["recent"]>`
    select id, title, module, status, score, created_at::text, source from trainings where user_id = ${userId}
    order by created_at desc limit 8`;
  const levels = await sql<Overview["levels"]>`
    select module, round(sum(total_score)::numeric / greatest(sum(attempts),1))::int as avg from skill_stats where user_id = ${userId} group by module`;
  return { total: agg.total, avg: agg.avg, best: agg.best, streak, timeline: [...byDate.values()], skills, recent, levels };
}

export async function weakSpots(userId: string) {
  const sql = db();
  const skills = await sql<{ module: string; skill: string; avg: number; attempts: number }[]>`
    select module, skill, round(total_score::numeric / greatest(attempts,1))::int as avg, attempts
    from skill_stats where user_id = ${userId} and total_score::numeric / greatest(attempts,1) < 70
    order by avg asc limit 12`;
  const items = await sql<{ training_id: string; module: string; title: string; task: string; score: number; skill: string | null; created_at: string }[]>`
    select e.training_id, t.module, t.title, tk.content as task, e.score, e.skill, e.created_at::text
    from messages e
    join trainings t on t.id = e.training_id
    join lateral (select content from messages x where x.training_id = e.training_id and x.item = e.item and x.kind = 'task' order by id desc limit 1) tk on true
    where t.user_id = ${userId} and e.kind = 'eval' and e.score < 70
    order by e.created_at desc limit 20`;
  return { skills, items };
}
