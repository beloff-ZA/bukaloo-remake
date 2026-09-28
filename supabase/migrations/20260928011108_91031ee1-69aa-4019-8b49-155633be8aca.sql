ALTER TABLE public.campaigns
  ADD COLUMN IF NOT EXISTS schedule_activated_at timestamptz,
  ADD COLUMN IF NOT EXISTS schedule_activated_by uuid,
  ADD COLUMN IF NOT EXISTS schedule_activated_by_email text;