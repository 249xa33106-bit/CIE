import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { logAudit, requireAdmin } from "@/lib/admin-auth";

function csvEscape(value: string | boolean | null | undefined): string {
  const str = String(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const service = createServiceClient();
  const { data: voters, error } = await service
    .from("voters")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const headers = [
    "ID",
    "Full Name",
    "College",
    "Academic Year",
    "Role",
    "Department",
    "Duplicate Flagged",
    "Manual Verified",
    "Registered At",
  ];

  const rows = (voters ?? []).map((v) =>
    [
      csvEscape(v.id),
      csvEscape(v.full_name),
      csvEscape(v.college_name),
      csvEscape(v.academic_year),
      csvEscape(v.role),
      csvEscape(v.department),
      csvEscape(v.is_duplicate_flagged),
      csvEscape(v.manual_verified),
      csvEscape(v.created_at),
    ].join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");

  await logAudit(admin.id, "EXPORT_VOTERS_CSV", "voters", null, {
    count: voters?.length ?? 0,
  });

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ignite-2027-voters.csv"',
    },
  });
}
