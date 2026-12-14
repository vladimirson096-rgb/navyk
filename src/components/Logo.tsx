import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 font-semibold tracking-tight text-lg">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
        <rect width="28" height="28" rx="8" fill="var(--ink)" />
        <path d="M8 20V8l12 12V8" stroke="var(--bg)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="21.5" cy="6.5" r="3" fill="var(--accent)" />
      </svg>
      Navyk
    </Link>
  );
}
