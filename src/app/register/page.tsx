import { redirect } from "next/navigation";
import { getVoterIdFromCookie } from "@/lib/voter-session";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RegisterForm } from "@/components/register-form";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const existingVoterId = await getVoterIdFromCookie();
  if (existingVoterId) {
    redirect("/projects");
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-softgrey py-10 sm:py-14">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-royal">
                Step 1 of 2
              </span>
              <h1 className="mt-1 font-display text-2xl font-bold text-navy">
                Visitor Registration
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Register once to explore the IGNITE 2027 Project Expo and cast
                your single People&apos;s Choice vote.
              </p>
            </div>

            <RegisterForm />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
