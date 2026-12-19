import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { logAudit, requireAdmin } from "@/lib/admin-auth";

function csvEscape(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const service = createServiceClient();
  const [{ data: projects }, { data: votes }] = await Promise.all([
    service
      .from("projects")
      .select("id, project_code, project_name, team_name, college_name, category, approval_status"),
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

  const headers = [
    "Rank",
    "Project Code",
    "Project Name",
    "Team Name",
    "College",
    "Category",
    "Approval Status",
    "Total Votes",
  ];

  const rows = ranked.map((p, idx) =>
    [
      idx + 1,
      csvEscape(p.project_code),
      csvEscape(p.project_name),
      csvEscape(p.team_name),
      csvEscape(p.college_name),
      csvEscape(p.category),
      csvEscape(p.approval_status),
      p.votes,
    ].join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");

  await logAudit(admin.id, "EXPORT_RESULTS_CSV", "results", null, {
    total_votes: votes?.length ?? 0,
  });

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ignite-2027-results.csv"',
    },
  });
}
