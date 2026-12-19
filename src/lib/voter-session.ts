import crypto from "crypto";
import { cookies } from "next/headers";

const VOTER_COOKIE_NAME = "ignite2027_voter";
const VOTED_COOKIE_NAME = "ignite2027_voted";

function getSecret(): string {
  return (
    process.env.VOTER_COOKIE_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "ignite-2027-fallback-dev-secret-change-me"
  );
}

function signValue(value: string): string {
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(value)
    .digest("hex");
  return `${value}.${sig}`;
}

function verifyValue(signed: string): string | null {
  const idx = signed.lastIndexOf(".");
  if (idx === -1) return null;
  const value = signed.slice(0, idx);
  const sig = signed.slice(idx + 1);
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(value)
    .digest("hex");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;
  return value;
}

export async function setVoterSessionCookie(voterId: string) {
  const cookieStore = await cookies();
  cookieStore.set(VOTER_COOKIE_NAME, signValue(voterId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function getVoterIdFromCookie(): Promise<string | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(VOTER_COOKIE_NAME)?.value;
  if (!raw) return null;
  return verifyValue(raw);
}

export async function setVotedProjectCookie(projectName: string) {
  const cookieStore = await cookies();
  cookieStore.set(VOTED_COOKIE_NAME, signValue(projectName), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getVotedProjectFromCookie(): Promise<string | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(VOTED_COOKIE_NAME)?.value;
  if (!raw) return null;
  return verifyValue(raw);
}
