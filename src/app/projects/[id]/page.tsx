import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  ExternalLink,
  GraduationCap,
  PlayCircle,
  Tag,
  Users,
} from "lucide-react";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { getVotedProjectFromCookie, getVoterIdFromCookie } from "@/lib/voter-session";
import { EventSettings, Project, VotingStatus } from "@/types/database";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { VoteButton } from "@/components/vote-button";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: projectData }, { data: settingsData }] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .eq("approval_status", "approved")
      .eq("is_active", true)
      .single(),
    supabase.from("event_settings").select("*").limit(1).single(),
  ]);

  if (!projectData) {
    notFound();
  }

  const project = projectData as Project;
  const settings = settingsData as EventSettings | null;
  const votingStatus: VotingStatus = settings?.voting_status ?? "NOT_STARTED";

  const voterId = await getVoterIdFromCookie();
  let votedProjectName = await getVotedProjectFromCookie();

  if (voterId && !votedProjectName) {
    try {
      const service = createServiceClient();
      const { data: voteRow } = await service
        .from("votes")
        .select("project_id, projects(project_name)")
        .eq("voter_id", voterId)
        .maybeSingle();

      if (voteRow && voteRow.projects) {
        const proj = voteRow.projects as unknown as { project_name: string };
        votedProjectName = proj.project_name;
      }
    } catch {
      // Ignore
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-softgrey py-10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <Link
            href="/projects"
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Project Gallery
          </Link>

          <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {project.image_url && (
              <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.image_url}
                  alt={project.project_name}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="royal" className="gap-1">
                  <Tag className="h-3 w-3" />
                  {project.category}
                </Badge>
                {project.project_code && (
                  <Badge variant="outline" className="font-mono">
                    ID: {project.project_code}
                  </Badge>
                )}
              </div>

              <h1 className="mt-4 font-display text-2xl font-bold text-navy sm:text-3xl">
                {project.project_name}
              </h1>

              <p className="mt-3 text-base leading-relaxed text-slate-600">
                {project.short_description}
              </p>

              <div className="mt-6 grid gap-3 rounded-xl border border-slate-200 bg-softgrey p-4 sm:grid-cols-3">
                <div className="flex items-center gap-2.5 text-sm">
                  <Users className="h-4 w-4 shrink-0 text-royal" />
                  <div>
                    <span className="block text-xs text-slate-500">Team</span>
                    <span className="font-medium text-navy">{project.team_name}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 text-sm">
                  <Building2 className="h-4 w-4 shrink-0 text-royal" />
                  <div>
                    <span className="block text-xs text-slate-500">College</span>
                    <span className="font-medium text-navy">{project.college_name}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 text-sm">
                  <GraduationCap className="h-4 w-4 shrink-0 text-royal" />
                  <div>
                    <span className="block text-xs text-slate-500">Department</span>
                    <span className="font-medium text-navy">{project.department}</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-6">
                <section>
                  <h2 className="font-display text-lg font-semibold text-navy">
                    Problem Statement
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {project.problem_statement}
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-lg font-semibold text-navy">
                    Proposed Solution
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {project.proposed_solution}
                  </p>
                </section>
              </div>

              {(project.demo_url || project.website_url) && (
                <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-200 pt-6">
                  {project.demo_url && (
                    <a
                      href={project.demo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-navy hover:bg-softgrey"
                    >
                      <PlayCircle className="h-4 w-4 text-royal" />
                      Watch Demo Video
                    </a>
                  )}
                  {project.website_url && (
                    <a
                      href={project.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-navy hover:bg-softgrey"
                    >
                      <ExternalLink className="h-4 w-4 text-royal" />
                      Project Website / GitHub
                    </a>
                  )}
                </div>
              )}

              <div className="mt-8 border-t border-slate-200 pt-6">
                <div className="max-w-sm">
                  <VoteButton
                    projectId={project.id}
                    projectName={project.project_name}
                    isRegistered={Boolean(voterId)}
                    votedProjectName={votedProjectName}
                    votingStatus={votingStatus}
                  />
                </div>
              </div>
            </div>
          </article>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
