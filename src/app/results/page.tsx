import Link from "next/link";
import { Lock, Trophy } from "lucide-react";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { EventSettings } from "@/types/database";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ResultsPodium3D } from "@/components/three/results-podium-3d";

export const dynamic = "force-dynamic";

export default async function PublicResultsPage() {
  const supabase = await createClient();
  const { data: settingsData } = await supabase
    .from("event_settings")
    .select("*")
    .limit(1)
    .single();

  const settings = settingsData as EventSettings | null;
  const isPublished =
    settings?.results_published === true ||
    settings?.voting_status === "RESULTS_PUBLISHED";

  if (!isPublished) {
    return (
      <>
        <SiteHeader />
        <main className="flex-1 bg-softgrey py-16">
          <div className="mx-auto max-w-xl px-4 text-center sm:px-6">
            <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-navy/5 text-navy">
                <Lock className="h-6 w-6" />
              </div>
              <h1 className="font-display text-2xl font-bold text-navy">
                Results Not Yet Published
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                To keep voting fair, live standings and final results remain
                hidden until the CIE organizing team officially publishes them.
              </p>
              <div className="mt-6">
                <Button asChild>
                  <Link href="/projects">Explore Projects</Link>
                </Button>
              </div>
            </div>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  // Fetch published results using service role (aggregated counts only, never voter details)
  const service = createServiceClient();
  const [{ data: projects }, { data: votes }] = await Promise.all([
    service
      .from("projects")
      .select("id, project_code, project_name, team_name, college_name, category")
      .eq("approval_status", "approved"),
    service.from("votes").select("project_id"),
  ]);

  const counts = new Map<string, number>();
  for (const v of votes ?? []) {
    counts.set(v.project_id, (counts.get(v.project_id) ?? 0) + 1);
  }

  const ranked = (projects ?? [])
    .map((p) => ({
      ...p,
      votes: counts.get(p.id) ?? 0,
    }))
    .sort((a, b) => b.votes - a.votes);

  const winner = ranked[0];
  const totalVotes = votes?.length ?? 0;

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-softgrey py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="mb-8 text-center">
            <Badge variant="gold" className="mb-3">
              Official Results Published
            </Badge>
            <h1 className="font-display text-3xl font-bold text-navy">
              IGNITE 2027 – People&apos;s Choice Award
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Total Valid Votes Cast: <span className="font-semibold text-navy">{totalVotes}</span>
            </p>
          </div>

          <div className="mb-8">
            <ResultsPodium3D topThree={ranked.slice(0, 3)} />
          </div>

          {winner && (
            <div className="mb-8 rounded-xl border-2 border-gold bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3 text-gold-600">
                <Trophy className="h-6 w-6" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  People&apos;s Choice Winner
                </span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold text-navy">
                {winner.project_name}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {winner.team_name} &middot; {winner.college_name}
              </p>
              <p className="mt-3 text-sm font-semibold text-royal">
                {winner.votes} votes
              </p>
            </div>
          )}

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-softgrey text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Project</th>
                  <th className="hidden px-4 py-3 sm:table-cell">College</th>
                  <th className="px-4 py-3 text-right">Votes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ranked.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-semibold text-navy">#{idx + 1}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-navy">{item.project_name}</div>
                      <div className="text-xs text-slate-500">{item.team_name}</div>
                    </td>
                    <td className="hidden px-4 py-3 text-slate-600 sm:table-cell">
                      {item.college_name}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-navy">
                      {item.votes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
