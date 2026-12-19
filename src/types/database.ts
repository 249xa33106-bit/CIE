export type VotingStatus =
  | "NOT_STARTED"
  | "VOTING_OPEN"
  | "VOTING_PAUSED"
  | "VOTING_CLOSED"
  | "RESULTS_PUBLISHED";

export type ApprovalStatus = "pending" | "approved" | "rejected";
export type VoterRole = "Student" | "Faculty" | "Other";
export type AdminRole = "super_admin" | "admin" | "moderator";

export interface Project {
  id: string;
  project_code: string | null;
  project_name: string;
  team_name: string;
  college_name: string;
  department: string;
  category: string;
  short_description: string;
  problem_statement: string;
  proposed_solution: string;
  image_url: string | null;
  demo_url: string | null;
  website_url: string | null;
  approval_status: ApprovalStatus;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Voter {
  id: string;
  full_name: string;
  normalized_name: string;
  college_name: string;
  normalized_college: string;
  academic_year: string;
  role: VoterRole;
  department: string | null;
  privacy_consent: boolean;
  is_duplicate_flagged: boolean;
  manual_verified: boolean;
  created_at: string;
}

export interface Vote {
  id: string;
  voter_id: string;
  project_id: string;
  submitted_at: string;
}

export interface EventSettings {
  id: string;
  event_name: string;
  voting_status: VotingStatus;
  voting_start: string | null;
  voting_end: string | null;
  results_published: boolean;
  updated_at: string;
}

export interface AdminUser {
  id: string;
  user_id: string;
  name: string;
  role: AdminRole;
  created_at: string;
}

export interface AuditLog {
  id: string;
  admin_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown> | null;
  created_at: string;
}
