import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-5 text-center">
      <div>
        <div className="font-mono text-7xl font-semibold">404</div>
        <p className="mt-3 text-ink-2">Страница не найдена · Sahifa topilmadi</p>
        <Link href="/" className="mt-6 inline-flex h-10 items-center rounded-xl bg-ink px-4 font-medium text-bg">Navyk</Link>
      </div>
    </div>
  );
}
