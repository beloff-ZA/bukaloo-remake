INSERT INTO public.content_items (
  content_type, calendar_key, day_number, title, reflection,
  quran_arabic, quran_translation, quran_reference, extra_verses,
  guided_opening, closing_prayer, image_url, audio_enabled, status
)
SELECT
  'daily'::content_type,
  '08-16',
  NULL,
  c.title,
  c.reflection,
  c.quran_arabic,
  c.quran_translation,
  c.quran_reference,
  c.extra_verses,
  'O Allah, place intention within our hearts. Guide us to live this intention sincerely in our words, choices, and actions.',
  'O Allah, let the words we have heard settle within our hearts. Help us live with intention today. Guide our words, choices, and actions toward what pleases You. Forgive our shortcomings, accept our worship and our fasting, and draw us closer to You. Ameen.',
  c.image_url,
  c.audio_enabled,
  'approved'::content_status
FROM public.content_items c
WHERE c.content_type = 'ramadan_day' AND c.day_number = 1
AND NOT EXISTS (
  SELECT 1 FROM public.content_items d WHERE d.content_type = 'daily' AND d.calendar_key = '08-16'
);

CREATE UNIQUE INDEX IF NOT EXISTS content_items_daily_calendar_key_idx
  ON public.content_items (calendar_key)
  WHERE content_type = 'daily';