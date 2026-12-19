import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-softgrey py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-10">
            <h1 className="font-display text-2xl font-bold text-navy sm:text-3xl">
              Privacy &amp; Data Protection Policy
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              IGNITE 2027 – People&apos;s Choice Award | Centre for Innovation and
              Entrepreneurship (CIE), G. Pulla Reddy Engineering College, Kurnool
            </p>

            <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
              <section>
                <h2 className="font-display text-base font-semibold text-navy">
                  1. Data We Collect
                </h2>
                <p className="mt-1.5">
                  We collect only the minimum information required to conduct fair
                  event voting: your Full Name, College/Institution Name, Academic
                  Year, Role (Student, Faculty, or Other), and optionally your
                  Department.
                </p>
              </section>

              <section>
                <h2 className="font-display text-base font-semibold text-navy">
                  2. How We Use Your Data
                </h2>
                <p className="mt-1.5">
                  Your registration details are used solely to record your single
                  vote for the IGNITE 2027 People&apos;s Choice Award, prevent
                  duplicate submissions, and generate aggregated, anonymized
                  participation statistics (such as college-wise and role-wise
                  turnout).
                </p>
              </section>

              <section>
                <h2 className="font-display text-base font-semibold text-navy">
                  3. Confidentiality &amp; Non-Disclosure
                </h2>
                <p className="mt-1.5">
                  Voter identities are kept strictly private. Personal voter
                  details are never exposed through public APIs, never displayed
                  to project teams, and are accessible only to authorized CIE
                  event administrators.
                </p>
              </section>

              <section>
                <h2 className="font-display text-base font-semibold text-navy">
                  4. Data Retention &amp; Deletion Policy
                </h2>
                <p className="mt-1.5">
                  All personal voter registration records will be retained only
                  for the duration of IGNITE 2027 and post-event audit
                  verification, and will be permanently deleted within 30 days
                  after the official results are finalized. Aggregated,
                  non-personal vote counts may be archived by CIE for event
                  records.
                </p>
              </section>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
