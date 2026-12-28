-- Forum, yorumlar, mesajlar, bildirimler, çalışma alanı, etkinlikler, kaydedilenler; proje düzenleme ve silme.
-- 20261228010000_project_limit.sql dosyasından sonra çalıştırılır. Yeniden çalıştırmak veri silmez.

alter table public.projects add column if not exists likes integer not null default 0;

-- Üye, projenin sahibi veya kabul edilmiş ekip üyesi mi?
create or replace function public.in_team(project bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.projects where id = project and owner_id = auth.uid())
      or exists (select 1 from public.applications
                 where project_id = project and applicant_id = auth.uid() and status = 'accepted');
$$;

create table if not exists public.posts (
  id bigint generated always as identity primary key,
  project_id bigint not null references public.projects on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles on delete cascade,
  kind text not null check (kind in ('log', 'comment')),
  text text not null check (text ~ '\S' and length(text) <= 700),
  created_at timestamptz not null default now()
);
create index if not exists posts_project on public.posts (project_id);
create index if not exists posts_author on public.posts (author_id, created_at);

create table if not exists public.topics (
  id bigint generated always as identity primary key,
  author_id uuid not null default auth.uid() references public.profiles on delete cascade,
  kind text not null check (kind in ('Soru', 'Tartışma')),
  name text not null check (name ~ '\S' and length(name) <= 200),
  "desc" text not null check ("desc" ~ '\S' and length("desc") <= 700),
  cat text not null check (cat in ('Büyüme', 'Tasarım', 'Teknoloji', 'Finans')),
  tags text not null default '' check (length(tags) <= 200),
  solved boolean not null default false,
  votes integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists topics_author on public.topics (author_id, created_at);

create table if not exists public.answers (
  id bigint generated always as identity primary key,
  topic_id bigint not null references public.topics on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles on delete cascade,
  text text not null check (text ~ '\S' and length(text) <= 700),
  created_at timestamptz not null default now()
);
create index if not exists answers_topic on public.answers (topic_id);
create index if not exists answers_author on public.answers (author_id, created_at);

-- application_id doluysa başvuran ile proje sahibi, boşsa bütün ekip arasındaki yazışma.
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  project_id bigint not null references public.projects on delete cascade,
  application_id bigint references public.applications on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles on delete cascade,
  text text not null check (text ~ '\S' and length(text) <= 700),
  created_at timestamptz not null default now()
);
create index if not exists messages_project on public.messages (project_id);
create index if not exists messages_application on public.messages (application_id);
create index if not exists messages_author on public.messages (author_id, created_at);

create table if not exists public.work_items (
  id bigint generated always as identity primary key,
  project_id bigint not null references public.projects on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles on delete cascade,
  kind text not null check (kind in ('task', 'note', 'date', 'file')),
  text text not null check (text ~ '\S' and length(text) <= 200),
  day date,
  done boolean not null default false,
  created_at timestamptz not null default now(),
  check (kind <> 'date' or day is not null),
  check (kind <> 'file' or text ~* '^https?://.+')
);
create index if not exists work_items_project on public.work_items (project_id);
create index if not exists work_items_author on public.work_items (author_id, created_at);

create table if not exists public.events (
  id bigint generated always as identity primary key,
  author_id uuid not null default auth.uid() references public.profiles on delete cascade,
  name text not null check (name ~ '\S' and length(name) <= 200),
  "desc" text not null check ("desc" ~ '\S' and length("desc") <= 700),
  day date not null,
  place text not null check (place ~ '\S' and length(place) <= 200),
  url text not null default '' check (length(url) <= 200 and url ~* '^(https?://.+)?$'),
  joined integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists events_author on public.events (author_id, created_at);

-- Yalnızca sahibinin gördüğü işaretler. İki bağlantıyı birincil anahtar yapmak, API'nin proje-profil
-- ilişkisini belirsizleştirip proje listesini bozar; bu yüzden ayrı bir id ve unique kullanılır.
create table if not exists public.marks (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  project_id bigint not null references public.projects on delete cascade,
  kind text not null check (kind in ('like', 'save', 'follow')),
  unique (user_id, project_id, kind)
);
create index if not exists marks_project on public.marks (project_id);
create table if not exists public.topic_votes (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  topic_id bigint not null references public.topics on delete cascade,
  unique (user_id, topic_id)
);
create index if not exists topic_votes_topic on public.topic_votes (topic_id);
create table if not exists public.event_members (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  event_id bigint not null references public.events on delete cascade,
  unique (user_id, event_id)
);
create index if not exists event_members_event on public.event_members (event_id);
create table if not exists public.saved_offers (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  offer smallint not null check (offer between 0 and 99),
  unique (user_id, offer)
);

create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles on delete cascade,
  actor_id uuid references public.profiles on delete cascade,
  kind text not null,
  project_id bigint references public.projects on delete cascade,
  application_id bigint references public.applications on delete cascade,
  topic_id bigint references public.topics on delete cascade,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user on public.notifications (user_id, id desc);

-- Sayaçlar: kimin beğendiği gizli kalır, yalnızca toplam görünür.
create or replace function public.count_marks() returns trigger
language plpgsql security definer set search_path = '' as $$
declare step integer := case tg_op when 'INSERT' then 1 else -1 end;
  r jsonb := to_jsonb(case tg_op when 'INSERT' then new else old end);
begin
  if tg_table_name = 'marks' and r ->> 'kind' = 'like' then
    update public.projects set likes = likes + step where id = (r ->> 'project_id')::bigint;
  elsif tg_table_name = 'topic_votes' then
    update public.topics set votes = votes + step where id = (r ->> 'topic_id')::bigint;
  elsif tg_table_name = 'event_members' then
    update public.events set joined = joined + step where id = (r ->> 'event_id')::bigint;
  end if;
  return null;
end $$;

-- Bir üyenin saatte ekleyebileceği kayıt sayısını sınırla.
create or replace function public.limit_rate() returns trigger
language plpgsql security definer set search_path = '' as $$
declare recent integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(new.author_id::text, 0));
  execute format('select count(*) from public.%I where author_id = $1 and created_at > now() - interval ''1 hour''', tg_table_name)
    into recent using new.author_id;
  if recent >= tg_argv[0]::integer then
    raise exception 'rate limit' using errcode = 'IF429';
  end if;
  return new;
end $$;

-- Bildirim ekle. Aynı konuda okunmamış bir bildirim varsa yenisini açma.
create or replace function public.notify_member(target uuid, what text, project bigint, application bigint, topic bigint)
returns void language sql security definer set search_path = '' as $$
  insert into public.notifications (user_id, actor_id, kind, project_id, application_id, topic_id)
  select target, auth.uid(), what, project, application, topic
  where target is distinct from auth.uid() and not exists (
    select 1 from public.notifications n
    where n.user_id = target and not n.read and n.kind = what
      and n.project_id is not distinct from project
      and n.application_id is not distinct from application
      and n.topic_id is not distinct from topic);
$$;

create or replace function public.notify_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare owner uuid;
begin
  if tg_table_name = 'answers' then
    perform public.notify_member(t.author_id, 'answer', null, null, t.id) from public.topics t where t.id = new.topic_id;
    return null;
  end if;
  select owner_id into owner from public.projects where id = new.project_id;
  if tg_table_name = 'applications' then
    if tg_op = 'INSERT' then
      perform public.notify_member(owner, 'application', new.project_id, new.id, null);
    elsif new.status <> old.status and new.status <> 'pending' then
      perform public.notify_member(new.applicant_id, new.status, new.project_id, new.id, null);
    end if;
  elsif tg_table_name = 'posts' then
    if new.kind = 'comment' then
      perform public.notify_member(owner, 'comment', new.project_id, null, null);
    else
      perform public.notify_member(m.user_id, 'log', new.project_id, null, null)
        from public.marks m where m.project_id = new.project_id and m.kind = 'follow';
    end if;
  elsif new.application_id is not null then
    perform public.notify_member(owner, 'message', new.project_id, new.application_id, null);
    perform public.notify_member(a.applicant_id, 'message', new.project_id, a.id, null)
      from public.applications a where a.id = new.application_id;
  else
    perform public.notify_member(owner, 'team', new.project_id, null, null);
    perform public.notify_member(a.applicant_id, 'team', new.project_id, null, null)
      from public.applications a where a.project_id = new.project_id and a.status = 'accepted';
  end if;
  return null;
end $$;

create or replace trigger count_marks after insert or delete on public.marks for each row execute function public.count_marks();
create or replace trigger count_marks after insert or delete on public.topic_votes for each row execute function public.count_marks();
create or replace trigger count_marks after insert or delete on public.event_members for each row execute function public.count_marks();
create or replace trigger limit_rate before insert on public.posts for each row execute function public.limit_rate(30);
create or replace trigger limit_rate before insert on public.topics for each row execute function public.limit_rate(10);
create or replace trigger limit_rate before insert on public.answers for each row execute function public.limit_rate(30);
create or replace trigger limit_rate before insert on public.messages for each row execute function public.limit_rate(120);
create or replace trigger limit_rate before insert on public.work_items for each row execute function public.limit_rate(120);
create or replace trigger limit_rate before insert on public.events for each row execute function public.limit_rate(5);
create or replace trigger notify_change after insert or update of status on public.applications for each row execute function public.notify_change();
create or replace trigger notify_change after insert on public.posts for each row execute function public.notify_change();
create or replace trigger notify_change after insert on public.answers for each row execute function public.notify_change();
create or replace trigger notify_change after insert on public.messages for each row execute function public.notify_change();

revoke execute on function public.in_team(bigint), public.count_marks(), public.limit_rate(), public.notify_change(),
  public.notify_member(uuid, text, bigint, bigint, bigint) from public, anon, authenticated;
grant execute on function public.in_team(bigint) to authenticated;

-- Sütun yetkileri: yazan kişi, sayaçlar ve bildirimler istemciden gönderilemez.
revoke all on public.posts, public.topics, public.answers, public.messages, public.work_items, public.events, public.marks,
  public.topic_votes, public.event_members, public.saved_offers, public.notifications from anon, authenticated;
grant select on public.posts, public.topics, public.answers, public.events to anon;
grant select, delete on public.posts, public.topics, public.answers, public.messages, public.work_items, public.events,
  public.marks, public.topic_votes, public.event_members, public.saved_offers, public.notifications to authenticated;
grant insert (project_id, kind, text) on public.posts to authenticated;
grant insert (kind, name, "desc", cat, tags), update (solved) on public.topics to authenticated;
grant insert (topic_id, text) on public.answers to authenticated;
grant insert (project_id, application_id, text) on public.messages to authenticated;
grant insert (project_id, kind, text, day), update (done) on public.work_items to authenticated;
grant insert (name, "desc", day, place, url) on public.events to authenticated;
grant insert (project_id, kind) on public.marks to authenticated;
grant insert (topic_id) on public.topic_votes to authenticated;
grant insert (event_id) on public.event_members to authenticated;
grant insert (offer) on public.saved_offers to authenticated;
grant update (read) on public.notifications to authenticated;
grant update (name, "desc", cat, stage, mode, role, skill, img, url), delete on public.projects to authenticated;

alter table public.posts enable row level security;
alter table public.topics enable row level security;
alter table public.answers enable row level security;
alter table public.messages enable row level security;
alter table public.work_items enable row level security;
alter table public.events enable row level security;
alter table public.marks enable row level security;
alter table public.topic_votes enable row level security;
alter table public.event_members enable row level security;
alter table public.saved_offers enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "Sahip projesini düzenler" on public.projects;
create policy "Sahip projesini düzenler" on public.projects
  for update to authenticated using (owner_id = (select auth.uid()));
drop policy if exists "Sahip projesini siler" on public.projects;
create policy "Sahip projesini siler" on public.projects
  for delete to authenticated using (owner_id = (select auth.uid()));

drop policy if exists "Günlük ve yorumlar görünür" on public.posts;
create policy "Günlük ve yorumlar görünür" on public.posts for select to anon, authenticated using (true);
drop policy if exists "Üye yorum yapar, ekip günlük yazar" on public.posts;
create policy "Üye yorum yapar, ekip günlük yazar" on public.posts for insert to authenticated
  with check (author_id = (select auth.uid()) and (kind = 'comment' or public.in_team(project_id)));
drop policy if exists "Yazan veya proje sahibi siler" on public.posts;
create policy "Yazan veya proje sahibi siler" on public.posts for delete to authenticated using (
  author_id = (select auth.uid())
  or exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())));

drop policy if exists "Konular görünür" on public.topics;
create policy "Konular görünür" on public.topics for select to anon, authenticated using (true);
drop policy if exists "Üye konu açar" on public.topics;
create policy "Üye konu açar" on public.topics for insert to authenticated with check (author_id = (select auth.uid()));
drop policy if exists "Açan konuyu çözüldü yapar" on public.topics;
create policy "Açan konuyu çözüldü yapar" on public.topics for update to authenticated using (author_id = (select auth.uid()));
drop policy if exists "Açan konuyu siler" on public.topics;
create policy "Açan konuyu siler" on public.topics for delete to authenticated using (author_id = (select auth.uid()));

drop policy if exists "Yanıtlar görünür" on public.answers;
create policy "Yanıtlar görünür" on public.answers for select to anon, authenticated using (true);
drop policy if exists "Üye yanıtlar" on public.answers;
create policy "Üye yanıtlar" on public.answers for insert to authenticated with check (author_id = (select auth.uid()));
drop policy if exists "Yazan yanıtını siler" on public.answers;
create policy "Yazan yanıtını siler" on public.answers for delete to authenticated using (author_id = (select auth.uid()));

-- applications tablosunun kendi kuralı başvuruyu yalnızca başvurana ve proje sahibine gösterir.
drop policy if exists "Mesajı tarafları görür" on public.messages;
create policy "Mesajı tarafları görür" on public.messages for select to authenticated using (
  case when application_id is null then public.in_team(project_id)
  else exists (select 1 from public.applications a where a.id = application_id) end);
drop policy if exists "Taraflar mesaj yazar" on public.messages;
create policy "Taraflar mesaj yazar" on public.messages for insert to authenticated with check (
  author_id = (select auth.uid()) and
  case when application_id is null then public.in_team(project_id)
  else exists (select 1 from public.applications a where a.id = application_id and a.project_id = messages.project_id
      and (a.status <> 'rejected' or a.applicant_id <> (select auth.uid()))) end);
drop policy if exists "Yazan mesajını siler" on public.messages;
create policy "Yazan mesajını siler" on public.messages for delete to authenticated using (author_id = (select auth.uid()));

drop policy if exists "Çalışma alanı ekibindir" on public.work_items;
create policy "Çalışma alanı ekibindir" on public.work_items for all to authenticated
  using (public.in_team(project_id)) with check (public.in_team(project_id));

drop policy if exists "Etkinlikler görünür" on public.events;
create policy "Etkinlikler görünür" on public.events for select to anon, authenticated using (true);
drop policy if exists "Üye etkinlik ekler" on public.events;
create policy "Üye etkinlik ekler" on public.events for insert to authenticated with check (author_id = (select auth.uid()));
drop policy if exists "Ekleyen etkinliği siler" on public.events;
create policy "Ekleyen etkinliği siler" on public.events for delete to authenticated using (author_id = (select auth.uid()));

drop policy if exists "İşaretler sahibinindir" on public.marks;
create policy "İşaretler sahibinindir" on public.marks for all to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Oylar sahibinindir" on public.topic_votes;
create policy "Oylar sahibinindir" on public.topic_votes for all to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Katılım sahibinindir" on public.event_members;
create policy "Katılım sahibinindir" on public.event_members for all to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Kaydedilen fırsatlar sahibinindir" on public.saved_offers;
create policy "Kaydedilen fırsatlar sahibinindir" on public.saved_offers for all to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Bildirimler sahibinindir" on public.notifications;
create policy "Bildirimler sahibinindir" on public.notifications for all to authenticated using (user_id = (select auth.uid()));
