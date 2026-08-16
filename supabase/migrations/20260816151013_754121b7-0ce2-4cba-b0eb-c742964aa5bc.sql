ALTER TABLE public.content_items
  ADD COLUMN IF NOT EXISTS quran_source text,
  ADD COLUMN IF NOT EXISTS needs_quran_source boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS needs_religious_review boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS editorial_draft boolean NOT NULL DEFAULT false;

ALTER TABLE public.analytics_events
  ADD COLUMN IF NOT EXISTS platform text;