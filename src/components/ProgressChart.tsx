"use client";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useI18n } from "./I18nProvider";

export function ProgressChart({ data }: { data: { date: string; sales: number | null; interview: number | null }[] }) {
  const { t, locale } = useI18n();
  const fmt = (d: string) => new Date(d).toLocaleDateString(locale === "uz" ? "uz-Latn-UZ" : "ru-RU", { day: "numeric", month: "short" });
  const hasSales = data.some((d) => d.sales != null);
  const hasInt = data.some((d) => d.interview != null);
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
          <CartesianGrid stroke="var(--line)" vertical={false} />
          <XAxis dataKey="date" tickFormatter={fmt} tick={{ fill: "var(--ink-3)", fontSize: 12 }} axisLine={{ stroke: "var(--line)" }} tickLine={false} minTickGap={24} />
          <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fill: "var(--ink-3)", fontSize: 12, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={{ stroke: "var(--line-strong)" }}
            labelFormatter={(l) => fmt(String(l))}
            contentStyle={{ background: "var(--bg-elev)", border: "1px solid var(--line)", borderRadius: 12, color: "var(--ink)", fontSize: 13 }}
            itemStyle={{ color: "var(--ink)" }}
          />
          {hasSales && hasInt && <Legend iconType="plainline" wrapperStyle={{ fontSize: 13, color: "var(--ink-2)" }} />}
          {hasSales && <Line type="monotone" dataKey="sales" name={t.train.sales} stroke="var(--series-1)" strokeWidth={2} dot={{ r: 4, strokeWidth: 2, stroke: "var(--bg-elev)", fill: "var(--series-1)" }} activeDot={{ r: 6 }} connectNulls />}
          {hasInt && <Line type="monotone" dataKey="interview" name={t.train.interview} stroke="var(--series-2)" strokeWidth={2} dot={{ r: 4, strokeWidth: 2, stroke: "var(--bg-elev)", fill: "var(--series-2)" }} activeDot={{ r: 6 }} connectNulls />}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
