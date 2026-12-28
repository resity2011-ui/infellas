-- Bir üye en fazla 10 proje açabilir. Tekrar çalıştırılabilir.

create or replace function public.limit_projects() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Aynı üyenin eşzamanlı istekleri sırayla sayılsın.
  perform pg_advisory_xact_lock(hashtextextended(new.owner_id::text, 0));
  if (select count(*) from public.projects where owner_id = new.owner_id) >= 10 then
    raise sqlstate 'PT429' using message = 'project limit reached';
  end if;
  return new;
end $$;
revoke execute on function public.limit_projects() from public, anon, authenticated;

drop trigger if exists limit_projects on public.projects;
create trigger limit_projects before insert on public.projects
  for each row execute function public.limit_projects();
