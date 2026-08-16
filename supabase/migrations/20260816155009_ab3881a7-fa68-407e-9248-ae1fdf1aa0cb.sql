ALTER TABLE public.qr_campaigns
  ADD COLUMN IF NOT EXISTS destination_path text NOT NULL DEFAULT '/daily-prayers',
  ADD COLUMN IF NOT EXISTS is_primary boolean NOT NULL DEFAULT false;

UPDATE public.qr_campaigns SET destination_path = '/daily-prayers';

INSERT INTO public.qr_campaigns (slug, name, active, campaign_id, source, product, retailer, batch, destination_path, is_primary)
SELECT 'daily-prayers', 'Bu-Ka Daily Prayers QR', true, campaign_id, source, product, retailer, batch, '/daily-prayers', true
FROM public.qr_campaigns WHERE slug = 'buka-daily'
ON CONFLICT (slug) DO UPDATE SET active = true, is_primary = true, destination_path = '/daily-prayers';

INSERT INTO public.qr_campaigns (slug, name, active, destination_path, is_primary)
SELECT 'daily-prayers', 'Bu-Ka Daily Prayers QR', true, '/daily-prayers', true
WHERE NOT EXISTS (SELECT 1 FROM public.qr_campaigns WHERE slug = 'daily-prayers');

UPDATE public.qr_campaigns SET is_primary = false WHERE slug <> 'daily-prayers';
UPDATE public.qr_campaigns SET active = true, name = 'Bu-ka Daily QR (legacy alias)' WHERE slug = 'buka-daily';