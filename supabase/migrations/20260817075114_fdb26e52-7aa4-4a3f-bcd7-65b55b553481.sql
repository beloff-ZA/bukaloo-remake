insert into public.qr_campaigns (campaign_id, slug, name, active, is_primary, destination_path, product, source)
select campaign_id, 'ramadan-day-1', 'Bu-Ka Ramadan Day 1 QR', true, true, '/ramadan?day=1', product, source
from public.qr_campaigns where slug = 'daily-prayers'
on conflict do nothing;

update public.qr_campaigns set is_primary = false where slug <> 'ramadan-day-1';
update public.qr_campaigns set destination_path = '/ramadan?day=1' where slug in ('daily-prayers','buka-daily');