import { createClient, createServiceClient } from "@/lib/supabase/server";
import { getVotedProjectFromCookie, getVoterIdFromCookie } from "@/lib/voter-session";
import { EventSettings, Project, VotingStatus } from "@/types/database";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { VotingStatusBadge } from "@/components/voting-status-badge";
import { ProjectGalleryClient } from "@/components/project-gallery-client";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const supabase = await createClient();

  const [{ data: projectsData }, { data: settingsData }] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .eq("approval_status", "approved")
      .eq("is_active", true)
      .order("created_at", { ascending: true }),
    supabase.from("event_settings").select("*").limit(1).single(),
  ]);

  const projects = (projectsData ?? []) as Project[];
  const settings = settingsData as EventSettings | null;
  const votingStatus: VotingStatus = settings?.voting_status ?? "NOT_STARTED";

  const voterId = await getVoterIdFromCookie();
  let votedProjectName = await getVotedProjectFromCookie();

  // Also verify against DB if voterId exists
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
      // Ignore if service key not configured yet
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-softgrey py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy sm:text-3xl">
                Project Expo Gallery
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Explore approved student innovations participating in IGNITE 2027.
              </p>
            </div>
            <VotingStatusBadge status={votingStatus} />
          </div>

          <ProjectGalleryClient
            projects={projects}
            votingStatus={votingStatus}
            isRegistered={Boolean(voterId)}
            votedProjectName={votedProjectName}
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
