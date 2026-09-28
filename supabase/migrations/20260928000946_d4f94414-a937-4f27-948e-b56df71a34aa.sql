ALTER TABLE public.content_items ADD COLUMN IF NOT EXISTS youtube_url text;

UPDATE public.content_items ci
SET youtube_url = 'https://youtube.com/shorts/CJ3TjN3LImI?si=lQctuQgI3QEtWFnQ'
FROM public.campaigns c
WHERE ci.campaign_id = c.id
  AND c.type = 'ramadan'
  AND c.status = 'active'
  AND ci.content_type = 'ramadan_day'
  AND ci.day_number = 1;