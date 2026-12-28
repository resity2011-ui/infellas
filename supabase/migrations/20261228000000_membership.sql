-- Infellas ilk sürüm: profiller, ortak projeler ve ekip başvuruları.
-- Yetkiler burada uygulanır; tarayıcıdaki kod değiştirilse de kurallar aşılamaz.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (name ~ '\S' and length(name) <= 200),
  bio text not null default '' check (length(bio) <= 200),
  skill text not null default '' check (length(skill) <= 200),
  area text not null default '' check (length(area) <= 200),
  exp text not null default '' check (length(exp) <= 200),
  hours text not null default '' check (length(hours) <= 200),
  github text not null default '' check (length(github) <= 200 and github ~* '^(https?://.+)?$'),
  linkedin text not null default '' check (length(linkedin) <= 200 and linkedin ~* '^(https?://.+)?$'),
  img text not null default '' check (length(img) <= 200 and img ~* '^(https?://.+)?$')
);

create table public.projects (
  id bigint generated always as identity primary key,
  owner_id uuid not null default auth.uid() references public.profiles on delete cascade,
  name text not null check (name ~ '\S' and length(name) <= 200),
  "desc" text not null check ("desc" ~ '\S' and length("desc") <= 700),
  cat text not null check (cat in ('Tarım', 'Eğitim', 'Sağlık', 'Enerji', 'İş dünyası', 'Turizm')),
  stage text not null check (stage in ('Fikir', 'Prototip', 'MVP', 'Yayında')),
  mode text not null check (mode in ('Uzaktan', 'Hibrit', 'Ofiste')),
  role text not null default '' check (length(role) <= 200),
  skill text not null default '' check (length(skill) <= 200),
  img text not null default '' check (length(img) <= 200 and img ~* '^(https?://.+)?$'),
  url text not null default '' check (length(url) <= 200 and url ~* '^(https?://.+)?$'),
  created_at timestamptz not null default now()
);
create index on public.projects (owner_id);

create table public.applications (
  id bigint generated always as identity primary key,
  project_id bigint not null references public.projects on delete cascade,
  applicant_id uuid not null default auth.uid() references public.profiles on delete cascade,
  text text not null check (text ~ '\S' and length(text) <= 700),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  unique (project_id, applicant_id)
);
create index on public.applications (applicant_id);

-- Kayıt olan her üyeye profil aç.
create function public.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(nullif(left(btrim(new.raw_user_meta_data ->> 'name'), 200), ''), 'Infellas'));
  return new;
end $$;
revoke execute on function public.create_profile() from public, anon, authenticated;
create trigger create_profile after insert on auth.users
  for each row execute function public.create_profile();

-- Sütun yetkileri: sahip, başvuran ve ilk durum istemciden gönderilemez.
revoke all on public.profiles, public.projects, public.applications from anon, authenticated;
grant select (id, name, img) on public.profiles to anon;
grant select on public.profiles to authenticated;
grant update (name, bio, skill, area, exp, hours, github, linkedin, img) on public.profiles to authenticated;
grant select on public.projects to anon, authenticated;
grant insert (name, "desc", cat, stage, mode, role, skill, img, url) on public.projects to authenticated;
grant select, delete on public.applications to authenticated;
grant insert (project_id, text) on public.applications to authenticated;
grant update (status) on public.applications to authenticated;

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.applications enable row level security;

create policy "Profiller görünür" on public.profiles
  for select to anon, authenticated using (true);
create policy "Üye kendi profilini düzenler" on public.profiles
  for update to authenticated using (id = (select auth.uid()));

create policy "Projeler herkese görünür" on public.projects
  for select to anon, authenticated using (true);
create policy "Üye kendi adına proje açar" on public.projects
  for insert to authenticated with check (owner_id = (select auth.uid()));

create policy "Başvuruyu başvuran ve proje sahibi görür" on public.applications
  for select to authenticated using (
    applicant_id = (select auth.uid())
    or exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid()))
  );
create policy "Üye başkasının açık pozisyonuna başvurur" on public.applications
  for insert to authenticated with check (
    applicant_id = (select auth.uid())
    and exists (select 1 from public.projects p where p.id = project_id and p.owner_id <> (select auth.uid()) and p.role <> '')
  );
create policy "Başvuruyu yalnızca proje sahibi sonuçlandırır" on public.applications
  for update to authenticated using (
    exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid()))
  );
create policy "Başvuran başvurusunu geri çeker" on public.applications
  for delete to authenticated using (applicant_id = (select auth.uid()));
