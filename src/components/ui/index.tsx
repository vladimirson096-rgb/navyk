"use client";
import clsx from "clsx";
import { forwardRef } from "react";

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "outline" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, BtnProps>(function Button(
  { variant = "primary", size = "md", loading, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-[background,color,border,transform] active:translate-y-px disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap",
        size === "sm" && "h-8 px-3 text-sm",
        size === "md" && "h-10 px-4 text-[15px]",
        size === "lg" && "h-12 px-6 text-base",
        variant === "primary" && "bg-ink text-bg hover:bg-accent hover:text-accent-ink",
        variant === "outline" && "border border-line-strong bg-elev hover:border-ink",
        variant === "ghost" && "hover:bg-sunk text-ink-2 hover:text-ink",
        variant === "danger" && "border border-bad/40 text-bad hover:bg-bad-soft",
        className,
      )}
      {...rest}
    >
      {loading && <span className="size-4 rounded-full border-2 border-current border-r-transparent animate-spin" />}
      {children}
    </button>
  );
});

export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx("rounded-2xl border border-line bg-elev", className)} {...rest}>
      {children}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label block mb-2">{label}</span>
      {children}
      {hint && <span className="block mt-1.5 text-xs text-ink-3">{hint}</span>}
    </label>
  );
}

export const inputCls =
  "w-full rounded-xl border border-line-strong bg-elev px-3.5 py-2.5 text-[15px] placeholder:text-ink-3 focus:border-ink focus:outline-none transition-colors";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...p }, ref) {
  return <input ref={ref} className={clsx(inputCls, className)} {...p} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...p }, ref) {
  return <textarea ref={ref} className={clsx(inputCls, "resize-y min-h-28 leading-relaxed", className)} {...p} />;
});

/** Группа выбора из «чипов» — заменяет select там, где вариантов немного. */
export function Chips<T extends string>({
  options,
  value,
  onChange,
  multiple,
  className,
}: {
  options: { value: T; label: string; sub?: string }[];
  value: T | T[] | undefined;
  onChange: (v: T) => void;
  multiple?: boolean;
  className?: string;
}) {
  const isOn = (v: T) => (multiple ? Array.isArray(value) && value.includes(v) : value === v);
  return (
    <div className={clsx("flex flex-wrap gap-2", className)} role={multiple ? "group" : "radiogroup"}>
      {options.map((o) => (
        <button
          type="button"
          key={o.value}
          role={multiple ? "checkbox" : "radio"}
          aria-checked={isOn(o.value)}
          onClick={() => onChange(o.value)}
          className={clsx(
            "rounded-xl border px-3 py-2 text-left text-sm transition-colors",
            isOn(o.value) ? "border-ink bg-ink text-bg" : "border-line-strong bg-elev hover:border-ink",
          )}
        >
          <span className="font-medium">{o.label}</span>
          {o.sub && <span className={clsx("block text-xs mt-0.5", isOn(o.value) ? "opacity-70" : "text-ink-3")}>{o.sub}</span>}
        </button>
      ))}
    </div>
  );
}

export function scoreTone(s: number) {
  return s >= 80 ? "good" : s >= 55 ? "warn" : "bad";
}

export function ScoreBadge({ score, size = "md" }: { score: number; size?: "sm" | "md" | "lg" }) {
  const tone = scoreTone(score);
  return (
    <span
      className={clsx(
        "inline-flex items-baseline gap-0.5 rounded-lg font-mono tabular-nums font-semibold",
        tone === "good" && "bg-good-soft text-good",
        tone === "warn" && "bg-warn-soft text-warn",
        tone === "bad" && "bg-bad-soft text-bad",
        size === "sm" && "px-1.5 py-0.5 text-xs",
        size === "md" && "px-2 py-1 text-sm",
        size === "lg" && "px-3 py-1.5 text-2xl",
      )}
    >
      {score}
      <span className="opacity-60 text-[0.7em] font-normal">/100</span>
    </span>
  );
}

/** Горизонтальная шкала 0–100 с делениями — фирменный элемент интерфейса. */
export function ScoreBar({ score, label, comment }: { score: number; label: string; comment?: string }) {
  const tone = scoreTone(score);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className="font-mono tabular-nums text-ink-2">{score}</span>
      </div>
      <div className="relative mt-1.5 h-2 rounded-full bg-sunk overflow-hidden">
        <div
          className={clsx("h-full rounded-full", tone === "good" && "bg-good", tone === "warn" && "bg-warn", tone === "bad" && "bg-bad")}
          style={{ width: `${score}%` }}
        />
        {[25, 50, 75].map((x) => (
          <span key={x} className="absolute top-0 h-full w-px bg-bg/70" style={{ left: `${x}%` }} />
        ))}
      </div>
      {comment && <p className="mt-1.5 text-sm text-ink-2 leading-relaxed">{comment}</p>}
    </div>
  );
}

export function PageHead({ title, lead, kicker, action }: { title: string; lead?: string; kicker?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {kicker && <div className="label mb-2">{kicker}</div>}
        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">{title}</h1>
        {lead && <p className="mt-2 text-ink-2 leading-relaxed">{lead}</p>}
      </div>
      {action}
    </div>
  );
}

export function ErrorNote({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return <div className="rounded-xl border border-bad/30 bg-bad-soft px-3.5 py-2.5 text-sm text-bad">{children}</div>;
}
