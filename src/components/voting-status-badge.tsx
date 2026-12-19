import { VotingStatus } from "@/types/database";
import { Badge } from "@/components/ui/badge";

const STATUS_CONFIG: Record<
  VotingStatus,
  { label: string; variant: "outline" | "success" | "warning" | "destructive" | "gold" }
> = {
  NOT_STARTED: { label: "Voting Not Started", variant: "outline" },
  VOTING_OPEN: { label: "Voting Open", variant: "success" },
  VOTING_PAUSED: { label: "Voting Paused", variant: "warning" },
  VOTING_CLOSED: { label: "Voting Closed", variant: "destructive" },
  RESULTS_PUBLISHED: { label: "Results Published", variant: "gold" },
};

export function VotingStatusBadge({ status }: { status: VotingStatus }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.NOT_STARTED;
  return (
    <Badge variant={cfg.variant} className="gap-1.5 px-3 py-1 text-xs font-semibold">
      <span
        className={`h-2 w-2 rounded-full ${
          status === "VOTING_OPEN"
            ? "bg-emerald-500 animate-pulse"
            : status === "VOTING_PAUSED"
            ? "bg-amber-500"
            : status === "VOTING_CLOSED"
            ? "bg-red-500"
            : status === "RESULTS_PUBLISHED"
            ? "bg-gold-600"
            : "bg-slate-400"
        }`}
      />
      {cfg.label}
    </Badge>
  );
}
