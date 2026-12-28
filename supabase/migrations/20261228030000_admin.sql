-- Yönetim paneli: yönetici yetkisi, üye engelleme ve uygunsuz içeriği kaldırma.
-- 20261228020000_community.sql dosyasından sonra çalıştırılır. Yeniden çalıştırmak veri silmez.
-- Yönetici buradan seçilmez; UYELIK.md içindeki "Yönetim paneli" adımı ile SQL Editor'den eklenir.

create table if not exists public.admins (
  user_id uuid primary key references public.profiles on delete cascade
);
create table if not exists public.blocked_members (
  user_id uuid primary key references public.profiles on delete cascade,
  created_at timestamptz not null default now()
);
-- Kural ve yetki yok: iki tabloya da tarayıcıdan erişilemez.
alter table public.admins enable row level security;
alter table public.blocked_members enable row level security;
revoke all on public.admins, public.blocked_members from anon, authenticated;

-- İkisi de yalnızca isteği yapan üyenin kendi durumunu söyler.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
create or replace function public.is_blocked() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.blocked_members where user_id = auth.uid());
$$;

create or replace function public.require_admin() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'admin only' using errcode = '42501';
  end if;
end $$;

create or replace function public.admin_stats() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare week timestamptz := now() - interval '7 days';
begin
  perform public.require_admin();
  return jsonb_build_object(
    'members', (select count(*) from public.profiles),
    'new_members', (select count(*) from public.profiles p join auth.users u on u.id = p.id where u.created_at > week),
    'blocked', (select count(*) from public.blocked_members),
    'projects', (select count(*) from public.projects),
    'new_projects', (select count(*) from public.projects where created_at > week),
    'applications', (select count(*) from public.applications),
    'pending', (select count(*) from public.applications where status = 'pending'),
    'posts', (select count(*) from public.posts),
    'new_posts', (select count(*) from public.posts where created_at > week),
    'topics', (select count(*) from public.topics),
    'answers', (select count(*) from public.answers),
    'events', (select count(*) from public.events),
    'coming_events', (select count(*) from public.events where day >= current_date));
end $$;

create or replace function public.admin_members()
returns table (id uuid, name text, img text, email text, created_at timestamptz, projects bigint, blocked boolean, admin boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_admin();
  return query
    select p.id, p.name, p.img, u.email::text, u.created_at,
      (select count(*) from public.projects q where q.owner_id = p.id),
      exists (select 1 from public.blocked_members b where b.user_id = p.id),
      exists (select 1 from public.admins a where a.user_id = p.id)
    from public.profiles p join auth.users u on u.id = p.id
    order by u.created_at desc
    limit 1000;
end $$;

-- Başvuru metni başvuran ile proje sahibi arasındadır; yöneticiye gönderilmez.
create or replace function public.admin_applications()
returns table (id bigint, project_id bigint, project text, applicant_id uuid, applicant text, img text, status text, created_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_admin();
  return query
    select a.id, a.project_id, q.name, a.applicant_id, p.name, p.img, a.status, a.created_at
    from public.applications a
    join public.projects q on q.id = a.project_id
    join public.profiles p on p.id = a.applicant_id
    order by a.id desc
    limit 200;
end $$;

create or replace function public.admin_block(member uuid, block boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_admin();
  if not block then
    delete from public.blocked_members where user_id = member;
  elsif exists (select 1 from public.admins where user_id = member) then
    raise exception 'admins cannot be blocked' using errcode = '42501';
  else
    insert into public.blocked_members (user_id) values (member) on conflict do nothing;
  end if;
end $$;

revoke execute on function public.is_admin(), public.is_blocked(), public.require_admin(), public.admin_stats(),
  public.admin_members(), public.admin_applications(), public.admin_block(uuid, boolean) from public, anon, authenticated;
grant execute on function public.is_admin(), public.is_blocked(), public.admin_stats(),
  public.admin_members(), public.admin_applications(), public.admin_block(uuid, boolean) to authenticated;

do $$
declare name text;
begin
  -- Yönetici herkese açık içeriği silebilir, değiştiremez.
  foreach name in array array['projects', 'posts', 'topics', 'answers', 'events'] loop
    execute format('drop policy if exists "Yönetici siler" on public.%I', name);
    execute format('create policy "Yönetici siler" on public.%I for delete to authenticated using ((select public.is_admin()))', name);
  end loop;
  -- Engellenen üye okuyabilir ve kendi kayıtlarını silebilir, yeni bir şey yazamaz veya değiştiremez.
  foreach name in array array['profiles', 'projects', 'applications', 'posts', 'topics', 'answers', 'messages', 'work_items', 'events'] loop
    execute format('drop policy if exists "Engelli üye ekleyemez" on public.%I', name);
    execute format('create policy "Engelli üye ekleyemez" on public.%I as restrictive for insert to authenticated with check (not (select public.is_blocked()))', name);
    execute format('drop policy if exists "Engelli üye değiştiremez" on public.%I', name);
    execute format('create policy "Engelli üye değiştiremez" on public.%I as restrictive for update to authenticated using (not (select public.is_blocked()))', name);
  end loop;
end $$;
