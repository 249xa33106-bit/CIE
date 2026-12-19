import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-softgrey">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-sm font-bold text-navy">
              IGNITE 2027 – CIE Innovation &amp; Startup Summit
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Centre for Innovation and Entrepreneurship (CIE), G. Pulla Reddy Engineering College, Kurnool
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Event Date: 16 January 2027
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
            <Link href="/projects" className="hover:text-navy">
              Project Gallery
            </Link>
            <Link href="/register" className="hover:text-navy">
              Voter Registration
            </Link>
            <Link href="/privacy" className="hover:text-navy">
              Privacy &amp; Data Policy
            </Link>
            <Link href="/admin" className="hover:text-navy">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
