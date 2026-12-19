"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Loader2, Vote } from "lucide-react";
import { VotingStatus } from "@/types/database";
import { Button } from "@/components/ui/button";

interface VoteButtonProps {
  projectId: string;
  projectName: string;
  isRegistered: boolean;
  votedProjectName: string | null;
  votingStatus: VotingStatus;
  compact?: boolean;
}

export function VoteButton({
  projectId,
  projectName,
  isRegistered,
  votedProjectName,
  votingStatus,
  compact = false,
}: VoteButtonProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justVotedName, setJustVotedName] = useState<string | null>(null);

  const effectiveVotedName = justVotedName || votedProjectName;

  if (effectiveVotedName) {
    const isThisProject = effectiveVotedName === projectName;
    return (
      <div
        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
          isThisProject
            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
            : "border-slate-200 bg-softgrey text-slate-600"
        }`}
      >
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
        <span>
          {isThisProject
            ? `Voted for ${effectiveVotedName}`
            : `Vote recorded (${effectiveVotedName})`}
        </span>
      </div>
    );
  }

  if (votingStatus !== "VOTING_OPEN") {
    return (
      <Button disabled variant="outline" size={compact ? "sm" : "default"} className="w-full">
        {votingStatus === "NOT_STARTED" && "Voting Not Started"}
        {votingStatus === "VOTING_PAUSED" && "Voting Paused"}
        {(votingStatus === "VOTING_CLOSED" || votingStatus === "RESULTS_PUBLISHED") &&
          "Voting Closed"}
      </Button>
    );
  }

  if (!isRegistered) {
    return (
      <Button asChild variant="outline" size={compact ? "sm" : "default"} className="w-full">
        <Link href="/register">Register to Vote</Link>
      </Button>
    );
  }

  async function handleConfirmVote() {
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project_id: projectId }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || data.error || "Could not submit vote.");
        setSubmitting(false);
        return;
      }

      if (typeof window !== "undefined") {
        localStorage.setItem("ignite2027_voted_project", projectName);
      }

      setJustVotedName(projectName);
      setConfirmOpen(false);
      setSubmitting(false);
      router.refresh();
    } catch {
      setError("Network error while submitting vote. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <>
      <Button
        onClick={() => setConfirmOpen(true)}
        size={compact ? "sm" : "default"}
        className="w-full"
      >
        <Vote className="h-4 w-4" />
        Vote for This Project
      </Button>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vote-confirm-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2 id="vote-confirm-title" className="font-display text-lg font-bold text-navy">
              Confirm Your Vote
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to vote for{" "}
              <span className="font-semibold text-navy">{projectName}</span>? You
              can submit only one vote.
            </p>

            {error && (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                {error}
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setConfirmOpen(false);
                  setError(null);
                }}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button onClick={handleConfirmVote} disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Confirm Vote"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
