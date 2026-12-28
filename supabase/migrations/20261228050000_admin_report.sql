-- Yönetim panelindeki grafikler: günlük yeni kayıt sayıları ve başvuru sonuçları.
-- 20261228030000_admin.sql dosyasından sonra çalıştırılır. Yalnızca okur, yeniden çalıştırılabilir.
-- Günler Türkiye saatine göredir. Silinen kayıtlar sayılmaz.

create or replace function public.admin_report() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Europe/Istanbul')::date;
  -- 12 hafta ve karşılaştırma için önceki 12 hafta
  first date := today - 167;
  since timestamptz := first::timestamp at time zone 'Europe/Istanbul';
begin
  perform public.require_admin();
  return jsonb_build_object(
    'daily', (
      with added as (
        select 'members' as kind, u.created_at from public.profiles p join auth.users u on u.id = p.id where u.created_at >= since
        union all select 'projects', created_at from public.projects where created_at >= since
        union all select 'applications', created_at from public.applications where created_at >= since
        union all select 'posts', created_at from public.posts where created_at >= since
        union all select 'forum', created_at from public.topics where created_at >= since
        union all select 'forum', created_at from public.answers where created_at >= since
        union all select 'events', created_at from public.events where created_at >= since
      ), counted as (
        select (created_at at time zone 'Europe/Istanbul')::date as day, kind, count(*) as n from added group by 1, 2
      )
      select jsonb_agg(jsonb_build_object('day', d.day, 'counts', coalesce(
          (select jsonb_object_agg(c.kind, c.n) from counted c where c.day = d.day), '{}'::jsonb)) order by d.day)
      from (select first + i as day from generate_series(0, 167) i) d),
    'statuses', (
      select coalesce(jsonb_object_agg(s.status, s.n), '{}'::jsonb)
      from (select status, count(*) as n from public.applications group by status) s));
end $$;

revoke execute on function public.admin_report() from public, anon, authenticated;
grant execute on function public.admin_report() to authenticated;
