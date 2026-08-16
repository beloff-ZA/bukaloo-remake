INSERT INTO public.content_items (content_type, calendar_key, title, status)
SELECT 'daily'::content_type, to_char(d, 'MM-DD'), '', 'draft'::content_status
FROM generate_series(date '2023-01-01', date '2023-12-31', interval '1 day') d
WHERE NOT EXISTS (
  SELECT 1 FROM public.content_items c
  WHERE c.content_type = 'daily' AND c.calendar_key = to_char(d, 'MM-DD')
);