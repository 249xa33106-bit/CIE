import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { voteSubmissionSchema } from "@/lib/validations";
import { checkRateLimit } from "@/lib/rate-limit";
import { getVoterIdFromCookie, setVotedProjectCookie } from "@/lib/voter-session";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = checkRateLimit(`vote:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, message: "Too many requests. Please wait a moment." },
      { status: 429 }
    );
  }

  const voterId = await getVoterIdFromCookie();
  if (!voterId) {
    return NextResponse.json(
      { success: false, message: "Please register before casting your vote." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = voteSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: "Invalid project selection." },
      { status: 400 }
    );
  }

  const service = createServiceClient();

  // Execute transaction-safe RPC
  const { data: rpcResult, error: rpcError } = await service.rpc("submit_vote", {
    p_voter_id: voterId,
    p_project_id: parsed.data.project_id,
  });

  if (rpcError || !rpcResult) {
    return NextResponse.json(
      { success: false, message: "Failed to record vote. Please try again." },
      { status: 500 }
    );
  }

  const result = rpcResult as { success: boolean; code?: string; message: string };
  if (!result.success) {
    const status =
      result.code === "ALREADY_VOTED"
        ? 409
        : result.code === "VOTING_NOT_OPEN"
        ? 403
        : 400;
    return NextResponse.json(result, { status });
  }

  // Fetch project name for confirmation cookie
  const { data: proj } = await service
    .from("projects")
    .select("project_name")
    .eq("id", parsed.data.project_id)
    .single();

  if (proj?.project_name) {
    await setVotedProjectCookie(proj.project_name);
  }

  return NextResponse.json({
    success: true,
    project_name: proj?.project_name ?? null,
    message: result.message,
  });
}
