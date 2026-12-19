import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { logAudit, requireAdmin } from "@/lib/admin-auth";
import { eventStatusUpdateSchema } from "@/lib/validations";

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = eventStatusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid voting status" }, { status: 400 });
  }

  const { voting_status } = parsed.data;
  const service = createServiceClient();

  const { data: current } = await service
    .from("event_settings")
    .select("id")
    .limit(1)
    .single();

  if (!current) {
    return NextResponse.json({ error: "Event settings not found" }, { status: 404 });
  }

  const updatePayload: Record<string, unknown> = {
    voting_status,
    results_published: voting_status === "RESULTS_PUBLISHED",
  };

  if (voting_status === "VOTING_OPEN") {
    updatePayload.voting_start = new Date().toISOString();
  }
  if (voting_status === "VOTING_CLOSED") {
    updatePayload.voting_end = new Date().toISOString();
  }

  const { data, error } = await service
    .from("event_settings")
    .update(updatePayload)
    .eq("id", current.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAudit(admin.id, "UPDATE_VOTING_STATUS", "event_settings", current.id, {
    voting_status,
  });

  return NextResponse.json({ settings: data });
}
