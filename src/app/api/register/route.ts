import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { voterRegistrationSchema } from "@/lib/validations";
import { normalizeText } from "@/lib/utils";
import { checkRateLimit } from "@/lib/rate-limit";
import { setVoterSessionCookie } from "@/lib/voter-session";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = checkRateLimit(`register:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = voterRegistrationSchema.safeParse(body);
  if (!parsed.success) {
    const firstError = parsed.error.errors[0]?.message || "Invalid registration data";
    return NextResponse.json({ error: firstError }, { status: 400 });
  }

  const { full_name, college_name, academic_year, role, department, privacy_consent } =
    parsed.data;

  const normalized_name = normalizeText(full_name);
  const normalized_college = normalizeText(college_name);

  const service = createServiceClient();

  // Check for existing voter with same normalized name + college (flag only, do not reject)
  const { data: existing } = await service
    .from("voters")
    .select("id")
    .eq("normalized_name", normalized_name)
    .eq("normalized_college", normalized_college)
    .limit(1);

  const is_duplicate_flagged = Boolean(existing && existing.length > 0);

  const { data: voter, error } = await service
    .from("voters")
    .insert({
      full_name,
      normalized_name,
      college_name,
      normalized_college,
      academic_year,
      role,
      department: department || null,
      privacy_consent,
      is_duplicate_flagged,
    })
    .select("id")
    .single();

  if (error || !voter) {
    return NextResponse.json(
      { error: "Could not save registration. Please try again." },
      { status: 500 }
    );
  }

  await setVoterSessionCookie(voter.id);

  return NextResponse.json({
    success: true,
    voter_id: voter.id,
  });
}
