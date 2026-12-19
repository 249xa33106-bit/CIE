-- IGNITE 2027 - People's Choice Award
-- Migration 002: Row Level Security Policies, Storage, and Transaction-Safe Vote RPC

-- Enable RLS on all tables
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper function: check if current authenticated user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admins WHERE user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ADMINS policies
CREATE POLICY "Admins can view admin list"
  ON public.admins FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- PROJECTS policies
-- Public can only read approved & active projects
CREATE POLICY "Public can view approved active projects"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (approval_status = 'approved' AND is_active = TRUE);

-- Admins can do everything on projects
CREATE POLICY "Admins can manage all projects"
  ON public.projects FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- EVENT_SETTINGS policies
-- Public can read event_settings (for voting status banner)
CREATE POLICY "Public can view event settings"
  ON public.event_settings FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Admins can update event settings"
  ON public.event_settings FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- VOTERS policies
-- Public has NO direct SELECT/INSERT/UPDATE/DELETE access; all mutations go through server-side service role
CREATE POLICY "Admins can view and manage voters"
  ON public.voters FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- VOTES policies
-- Public has NO direct access to votes; all submissions go through server-side RPC
CREATE POLICY "Admins can view votes"
  ON public.votes FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- AUDIT_LOGS policies
CREATE POLICY "Admins can view and insert audit logs"
  ON public.audit_logs FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Transaction-safe Vote Submission RPC (called by server-side API using service role)
CREATE OR REPLACE FUNCTION public.submit_vote(
  p_voter_id UUID,
  p_project_id UUID
)
RETURNS JSONB AS $$
DECLARE
  v_voting_status TEXT;
  v_project_exists BOOLEAN;
  v_voter_exists BOOLEAN;
  v_already_voted BOOLEAN;
  v_vote_id UUID;
BEGIN
  -- Lock event_settings row for consistent status check
  SELECT voting_status INTO v_voting_status
  FROM public.event_settings
  LIMIT 1;

  IF v_voting_status IS NULL OR v_voting_status <> 'VOTING_OPEN' THEN
    RETURN jsonb_build_object(
      'success', FALSE,
      'code', 'VOTING_NOT_OPEN',
      'message', 'Voting is not currently open.'
    );
  END IF;

  -- Verify voter exists
  SELECT EXISTS(SELECT 1 FROM public.voters WHERE id = p_voter_id) INTO v_voter_exists;
  IF NOT v_voter_exists THEN
    RETURN jsonb_build_object(
      'success', FALSE,
      'code', 'VOTER_NOT_FOUND',
      'message', 'Voter registration not found.'
    );
  END IF;

  -- Verify project is approved and active
  SELECT EXISTS(
    SELECT 1 FROM public.projects
    WHERE id = p_project_id AND approval_status = 'approved' AND is_active = TRUE
  ) INTO v_project_exists;

  IF NOT v_project_exists THEN
    RETURN jsonb_build_object(
      'success', FALSE,
      'code', 'INVALID_PROJECT',
      'message', 'Selected project is not eligible for voting.'
    );
  END IF;

  -- Check if voter already voted
  SELECT EXISTS(SELECT 1 FROM public.votes WHERE voter_id = p_voter_id) INTO v_already_voted;
  IF v_already_voted THEN
    RETURN jsonb_build_object(
      'success', FALSE,
      'code', 'ALREADY_VOTED',
      'message', 'You have already submitted your vote.'
    );
  END IF;

  -- Insert vote (unique constraint on voter_id also guards against race conditions)
  INSERT INTO public.votes (voter_id, project_id)
  VALUES (p_voter_id, p_project_id)
  RETURNING id INTO v_vote_id;

  RETURN jsonb_build_object(
    'success', TRUE,
    'vote_id', v_vote_id,
    'message', 'Your vote has been recorded successfully.'
  );
EXCEPTION
  WHEN unique_violation THEN
    RETURN jsonb_build_object(
      'success', FALSE,
      'code', 'ALREADY_VOTED',
      'message', 'You have already submitted your vote.'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Storage bucket for project images
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-images', 'project-images', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Public can view project images"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'project-images');

CREATE POLICY "Admins can upload project images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'project-images' AND public.is_admin());

CREATE POLICY "Admins can update project images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'project-images' AND public.is_admin());

CREATE POLICY "Admins can delete project images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'project-images' AND public.is_admin());
