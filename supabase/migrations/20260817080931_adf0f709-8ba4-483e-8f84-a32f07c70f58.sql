ALTER TABLE public.content_items
  ADD COLUMN IF NOT EXISTS flap_message text,
  ADD COLUMN IF NOT EXISTS audio_source_url text;

-- Ramadan campaign: align the four client-verified days.
UPDATE public.content_items SET title = 'Iftar', flap_message = 'Remember to help set the Iftar table'
  WHERE campaign_id = 'd0def8df-2ae9-4882-b0d2-d6dd88e1712c' AND day_number = 1;
UPDATE public.content_items SET title = 'Niyyah', flap_message = 'Don''t forget your Niyyah for fasting'
  WHERE campaign_id = 'd0def8df-2ae9-4882-b0d2-d6dd88e1712c' AND day_number = 3;
UPDATE public.content_items SET title = 'Laylatul Qadr', flap_message = 'Laylatul Qadr is the night of power'
  WHERE campaign_id = 'd0def8df-2ae9-4882-b0d2-d6dd88e1712c' AND day_number = 27;
UPDATE public.content_items SET title = 'Eid', flap_message = 'Eid Mubarak! Have a blessed celebration'
  WHERE campaign_id = 'd0def8df-2ae9-4882-b0d2-d6dd88e1712c' AND day_number = 30;

-- Only Days 1 and 3 have approved voice clips.
UPDATE public.content_items SET audio_enabled = (day_number IN (1, 3))
  WHERE campaign_id = 'd0def8df-2ae9-4882-b0d2-d6dd88e1712c';