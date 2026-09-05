
-- Airline Management Simulation v8
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null check (mode in ('practice','assessment')),
  airline_name text,
  business_model text check (business_model in ('LCC','FSC')),
  base text check (base in ('IST','SAW','ESB','ADB','AYT')),
  current_quarter int not null default 1 check (current_quarter between 1 and 8),
  status text not null default 'setup' check (status in ('setup','active','completed','bankrupt')),
  state jsonb not null default '{}'::jsonb,
  active_seconds int not null default 0,
  emergency_financing_count int not null default 0,
  final_score numeric(5,2),
  simulation_version text not null default '8.0',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);
create index if not exists games_user_id_idx on public.games(user_id);

create unique index if not exists one_active_assessment_per_user
on public.games(user_id)
where mode='assessment' and status in ('setup','active');

create table if not exists public.quarter_results (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  quarter int not null check (quarter between 1 and 8),
  decision_snapshot jsonb not null,
  result_snapshot jsonb not null,
  created_at timestamptz not null default now(),
  unique(game_id,quarter)
);
create index if not exists quarter_results_user_id_idx on public.quarter_results(user_id);
create index if not exists quarter_results_game_id_idx on public.quarter_results(game_id);

create table if not exists public.decision_journal (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  quarter int not null check (quarter between 1 and 8),
  main_decision text not null,
  reflection text not null,
  created_at timestamptz not null default now(),
  unique(game_id,quarter)
);
create index if not exists journal_user_id_idx on public.decision_journal(user_id);

create table if not exists public.assessment_activity (
  id bigint generated always as identity primary key,
  game_id uuid not null references public.games(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null,
  event_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists assessment_activity_user_id_idx on public.assessment_activity(user_id);
create index if not exists assessment_activity_game_id_idx on public.assessment_activity(game_id);

-- Profile trigger
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.profiles(id,email) values(new.id,coalesce(new.email,''))
  on conflict(id) do update set email=excluded.email;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert or update of email on auth.users
for each row execute function public.handle_new_user();

-- Instructor helper. Role is NOT user-editable.
create or replace function public.is_instructor()
returns boolean language sql stable security definer set search_path='' as $$
  select lower(coalesce((select email from auth.users where id=(select auth.uid())),''))='mahmut.bakir@samsun.edu.tr'
$$;
revoke execute on function public.is_instructor() from public;
grant execute on function public.is_instructor() to authenticated;

-- RLS
alter table public.profiles enable row level security;
alter table public.games enable row level security;
alter table public.quarter_results enable row level security;
alter table public.decision_journal enable row level security;
alter table public.assessment_activity enable row level security;

revoke all on public.profiles,public.games,public.quarter_results,public.decision_journal,public.assessment_activity from anon,authenticated;
grant select on public.profiles to authenticated;
grant select,insert,update on public.games to authenticated;
grant select on public.quarter_results,public.decision_journal,public.assessment_activity to authenticated;

create policy profiles_own_or_instructor_select on public.profiles for select to authenticated
using ((select auth.uid())=id or (select public.is_instructor()));

create policy games_own_select on public.games for select to authenticated
using ((select auth.uid())=user_id or (select public.is_instructor()));
create policy games_own_insert on public.games for insert to authenticated
with check ((select auth.uid())=user_id);
create policy games_own_update on public.games for update to authenticated
using ((select auth.uid())=user_id)
with check ((select auth.uid())=user_id);

create policy quarter_results_own_or_instructor on public.quarter_results for select to authenticated
using ((select auth.uid())=user_id or (select public.is_instructor()));
create policy journal_own_or_instructor on public.decision_journal for select to authenticated
using ((select auth.uid())=user_id or (select public.is_instructor()));
create policy activity_own_or_instructor on public.assessment_activity for select to authenticated
using ((select auth.uid())=user_id or (select public.is_instructor()));

-- Atomic Assessment submission. Inserts are only possible through this function.
create or replace function public.submit_assessment_quarter(
  p_game_id uuid,
  p_quarter int,
  p_decisions jsonb,
  p_results jsonb,
  p_journal jsonb
) returns void
language plpgsql
security definer
set search_path=''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_game public.games%rowtype;
begin
  if v_uid is null then raise exception 'Unauthenticated'; end if;
  select * into v_game from public.games
  where id=p_game_id and user_id=v_uid and mode='assessment'
  for update;
  if not found then raise exception 'Assessment game not found'; end if;
  if v_game.current_quarter<>p_quarter then raise exception 'Quarter mismatch or already submitted'; end if;
  if coalesce(trim(p_journal->>'main_decision'),'')='' or coalesce(trim(p_journal->>'reflection'),'')='' then
    raise exception 'Decision Journal is required';
  end if;

  insert into public.quarter_results(game_id,user_id,quarter,decision_snapshot,result_snapshot)
  values(p_game_id,v_uid,p_quarter,p_decisions,p_results);

  insert into public.decision_journal(game_id,user_id,quarter,main_decision,reflection)
  values(p_game_id,v_uid,p_quarter,p_journal->>'main_decision',p_journal->>'reflection');

  insert into public.assessment_activity(game_id,user_id,event_type,event_data)
  values(p_game_id,v_uid,'quarter_submitted',jsonb_build_object('quarter',p_quarter));

  update public.games
  set current_quarter=case when p_quarter<8 then p_quarter+1 else 8 end,
      status=case when p_quarter=8 then 'completed' else 'active' end,
      completed_at=case when p_quarter=8 then now() else null end,
      updated_at=now()
  where id=p_game_id;
end $$;

revoke execute on function public.submit_assessment_quarter(uuid,int,jsonb,jsonb,jsonb) from public;
grant execute on function public.submit_assessment_quarter(uuid,int,jsonb,jsonb,jsonb) to authenticated;
