CREATE TABLE public.content_reactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  content_item_id UUID NOT NULL REFERENCES public.content_items(id) ON DELETE CASCADE,
  reaction_type TEXT NOT NULL DEFAULT 'ameen',
  anonymous_visitor_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT content_reactions_type_chk CHECK (reaction_type IN ('ameen')),
  CONSTRAINT content_reactions_visitor_chk CHECK (char_length(anonymous_visitor_id) BETWEEN 8 AND 64),
  CONSTRAINT content_reactions_unique UNIQUE (content_item_id, reaction_type, anonymous_visitor_id)
);

CREATE INDEX content_reactions_item_idx ON public.content_reactions (content_item_id, reaction_type);
CREATE INDEX content_reactions_created_idx ON public.content_reactions (created_at);

GRANT SELECT ON public.content_reactions TO authenticated;
GRANT ALL ON public.content_reactions TO service_role;

ALTER TABLE public.content_reactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can read reactions"
  ON public.content_reactions FOR SELECT TO authenticated
  USING (public.is_active_staff(auth.uid()));