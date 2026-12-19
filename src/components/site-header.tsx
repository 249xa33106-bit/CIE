import Link from "next/link";
import { Award } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-gold">
            <Award className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block font-display text-sm font-bold tracking-tight text-navy sm:text-base">
              IGNITE 2027
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              People&apos;s Choice Award
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/projects"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-softgrey hover:text-navy"
          >
            Projects
          </Link>
          <Link
            href="/register"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-softgrey hover:text-navy"
          >
            Register &amp; Vote
          </Link>
          <Link
            href="/results"
            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-softgrey hover:text-navy sm:inline-block"
          >
            Results
          </Link>
        </nav>
      </div>
    </header>
  );
}
