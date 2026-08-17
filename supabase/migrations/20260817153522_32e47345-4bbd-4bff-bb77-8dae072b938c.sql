update public.campaigns set actual_start_date = '2026-08-08', end_confirmed = false where type = 'ramadan' and status = 'active';
insert into public.qr_campaigns (slug, name, active, destination_path, is_primary, campaign_id)
select 'ramadan', 'Ramadan Journey (permanent QR)', true, '/ramadan', true, id from public.campaigns where type='ramadan' and status='active'
on conflict (slug) do update set active = true, destination_path = '/ramadan', is_primary = true;
update public.qr_campaigns set is_primary = false where slug <> 'ramadan';