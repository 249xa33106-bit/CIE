import { redirect } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getAppUrl } from "@/lib/utils";
import { AdminDashboardClient } from "@/components/admin-dashboard-client";
import { AuditLog, EventSettings, Project, Voter } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await requireAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const service = createServiceClient();

  const [
    { data: settings },
    { data: projects },
    { data: voters },
    { data: votes },
    { data: auditLogs },
  ] = await Promise.all([
    service.from("event_settings").select("*").limit(1).single(),
    service.from("projects").select("*").order("created_at", { ascending: false }),
    service.from("voters").select("*").order("created_at", { ascending: false }),
    service.from("votes").select("project_id"),
    service.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(50),
  ]);

  return (
    <AdminDashboardClient
      admin={admin}
      initialSettings={(settings as EventSettings) ?? null}
      initialProjects={(projects as Project[]) ?? []}
      initialVoters={(voters as Voter[]) ?? []}
      initialVotes={(votes as { project_id: string }[]) ?? []}
      initialAuditLogs={(auditLogs as AuditLog[]) ?? []}
      appUrl={getAppUrl()}
    />
  );
}
