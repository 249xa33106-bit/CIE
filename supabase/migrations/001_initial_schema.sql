-- IGNITE 2027 - People's Choice Award
-- Migration 001: Initial Schema

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Admins table (linked to Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'moderator')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Projects table
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_code TEXT UNIQUE,
  project_name TEXT NOT NULL,
  team_name TEXT NOT NULL,
  college_name TEXT NOT NULL,
  department TEXT NOT NULL,
  category TEXT NOT NULL,
  short_description TEXT NOT NULL,
  problem_statement TEXT NOT NULL,
  proposed_solution TEXT NOT NULL,
  image_url TEXT,
  demo_url TEXT,
  website_url TEXT,
  approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Voters table
CREATE TABLE IF NOT EXISTS public.voters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  normalized_name TEXT NOT NULL,
  college_name TEXT NOT NULL,
  normalized_college TEXT NOT NULL,
  academic_year TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('Student', 'Faculty', 'Other')),
  department TEXT,
  privacy_consent BOOLEAN NOT NULL DEFAULT FALSE CHECK (privacy_consent = TRUE),
  is_duplicate_flagged BOOLEAN NOT NULL DEFAULT FALSE,
  manual_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Votes table (unique constraint on voter_id enforces 1 vote per voter)
CREATE TABLE IF NOT EXISTS public.votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  voter_id UUID NOT NULL UNIQUE REFERENCES public.voters(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Event Settings table (single-row configuration)
CREATE TABLE IF NOT EXISTS public.event_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name TEXT NOT NULL DEFAULT 'IGNITE 2027 – People''s Choice Award',
  voting_status TEXT NOT NULL DEFAULT 'NOT_STARTED' CHECK (
    voting_status IN ('NOT_STARTED', 'VOTING_OPEN', 'VOTING_PAUSED', 'VOTING_CLOSED', 'RESULTS_PUBLISHED')
  ),
  voting_start TIMESTAMPTZ,
  voting_end TIMESTAMPTZ,
  results_published BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Audit Logs table
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES public.admins(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_projects_approval_active ON public.projects(approval_status, is_active);
CREATE INDEX IF NOT EXISTS idx_projects_category ON public.projects(category);
CREATE INDEX IF NOT EXISTS idx_projects_college ON public.projects(college_name);
CREATE INDEX IF NOT EXISTS idx_voters_normalized ON public.voters(normalized_name, normalized_college);
CREATE INDEX IF NOT EXISTS idx_voters_college ON public.voters(college_name);
CREATE INDEX IF NOT EXISTS idx_voters_role ON public.voters(role);
CREATE INDEX IF NOT EXISTS idx_votes_project_id ON public.votes(project_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_event_settings_updated_at ON public.event_settings;
CREATE TRIGGER trg_event_settings_updated_at
  BEFORE UPDATE ON public.event_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Seed default event_settings row if none exists
INSERT INTO public.event_settings (event_name, voting_status, results_published)
SELECT 'IGNITE 2027 – People''s Choice Award', 'NOT_STARTED', FALSE
WHERE NOT EXISTS (SELECT 1 FROM public.event_settings);
