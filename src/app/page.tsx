import Link from "next/link";
import { ArrowRight, Calendar, MapPin, ShieldCheck, Sparkles, Vote } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { EventSettings, VotingStatus } from "@/types/database";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { VotingStatusBadge } from "@/components/voting-status-badge";
import { Button } from "@/components/ui/button";
import { HeroPavilionLazy } from "@/components/three/hero-pavilion-lazy";

export const dynamic = "force-dynamic";

async function getEventSettings(): Promise<EventSettings | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("event_settings")
      .select("*")
      .limit(1)
      .single();
    return data as EventSettings | null;
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const settings = await getEventSettings();
  const votingStatus: VotingStatus = settings?.voting_status ?? "NOT_STARTED";

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Full-screen Immersive 3D Hero Section */}
        <section className="relative min-h-[calc(100vh-4rem)] overflow-hidden border-b border-[#304B8E]/15 bg-[#F0EFE0]">
          {/* 3D Pavilion Background */}
          <div className="absolute inset-0 z-0 opacity-90">
            <HeroPavilionLazy />
          </div>

          {/* Subtle readability scrim on left for mobile/desktop text */}
          <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#F0EFE0]/95 via-[#F0EFE0]/80 to-transparent sm:via-[#F0EFE0]/60" />

          <div className="relative z-20 mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center px-4 py-14 sm:px-6">
            <div className="max-w-xl">
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center rounded-full border border-[#4688BD]/40 bg-[#83D7EA]/30 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#304B8E]">
                  CIE Innovation &amp; Startup Summit
                </span>
                <VotingStatusBadge status={votingStatus} />
              </div>

              <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-[#4688BD]">
                IGNITE 2027
              </p>
              <h1 className="mt-1 font-display text-4xl font-bold tracking-tight text-[#304B8E] sm:text-5xl">
                PEOPLE&apos;S CHOICE AWARD
              </h1>

              <p className="mt-4 text-lg font-medium text-[#304B8E]/90 sm:text-xl">
                Your Vote. Your Voice. Your Favourite Innovation.
              </p>

              <p className="mt-4 text-base leading-relaxed text-[#304B8E]/80">
                Step into the virtual Project Expo organized by the Centre for
                Innovation and Entrepreneurship (CIE). Explore student-led
                innovations from participating colleges and cast your vote.
              </p>

              <div className="mt-6 flex flex-wrap gap-4 text-sm font-medium text-[#304B8E]/85">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#4688BD]" />
                  <span>16 January 2027</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#4688BD]" />
                  <span>G. Pulla Reddy Engineering College</span>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  asChild
                  size="lg"
                  className="bg-[#304B8E] text-white hover:bg-[#243970]"
                >
                  <Link href="/projects">
                    EXPLORE PROJECTS
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-[#4688BD] bg-white/80 text-[#304B8E] hover:bg-[#83D7EA]/20"
                >
                  <Link href="/register">Register to Vote</Link>
                </Button>
                {votingStatus === "RESULTS_PUBLISHED" && (
                  <Button
                    asChild
                    size="lg"
                    className="bg-[#83D7EA] text-[#192852] hover:bg-[#5EC3DC]"
                  >
                    <Link href="/results">View Official Results</Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-10 max-w-xl">
              <h2 className="font-display text-2xl font-bold text-[#304B8E]">
                How the Exhibition Works
              </h2>
              <p className="mt-2 text-sm text-[#304B8E]/75">
                Register once and cast your vote in under a minute. No OTP or
                email verification required.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              <div className="rounded-xl border border-[#304B8E]/15 bg-[#F0EFE0]/60 p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[#83D7EA]/35 text-[#304B8E]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-semibold text-[#304B8E]">
                  1. Quick Registration
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#304B8E]/75">
                  Enter your name, college, academic year, and role. Your
                  personal details remain strictly private.
                </p>
              </div>

              <div className="rounded-xl border border-[#304B8E]/15 bg-[#F0EFE0]/60 p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[#83D7EA]/35 text-[#304B8E]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-semibold text-[#304B8E]">
                  2. Explore 3D Booths
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#304B8E]/75">
                  Walk through the 3D Project Expo or switch to the accessible
                  grid view to inspect innovations.
                </p>
              </div>

              <div className="rounded-xl border border-[#304B8E]/15 bg-[#F0EFE0]/60 p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[#4688BD]/20 text-[#304B8E]">
                  <Vote className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-semibold text-[#304B8E]">
                  3. Cast One Vote
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#304B8E]/75">
                  Select your favourite project and confirm. Each registered
                  visitor can submit one final vote.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
