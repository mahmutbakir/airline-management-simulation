-- Challenge Training persistence. Isolated from existing Practice/Assessment tables.
create table if not exists public.challenge_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  case_id text not null check (case_id in ('A','B','C','D')),
  engine_version text not null default '1.0',
  scenario_version text not null default '1.0',
  current_quarter integer not null check (current_quarter between 1 and 4),
  status text not null default 'in_progress' check (status in ('in_progress','completed')),
  state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  unique(user_id, case_id)
);

create table if not exists public.challenge_quarter_results (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.challenge_runs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  case_id text not null check (case_id in ('A','B','C','D')),
  quarter integer not null check (quarter between 1 and 4),
  engine_version text not null,
  scenario_version text not null,
  decisions jsonb not null default '{}'::jsonb,
  result jsonb not null default '{}'::jsonb,
  submitted_at timestamptz not null default now(),
  unique(run_id, quarter)
);

alter table public.challenge_runs enable row level security;
alter table public.challenge_quarter_results enable row level security;

create policy "challenge_runs_select_own" on public.challenge_runs for select using (auth.uid() = user_id);
create policy "challenge_runs_insert_own" on public.challenge_runs for insert with check (auth.uid() = user_id);
create policy "challenge_runs_update_own" on public.challenge_runs for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "challenge_results_select_own" on public.challenge_quarter_results for select using (auth.uid() = user_id);
create policy "challenge_results_insert_own" on public.challenge_quarter_results for insert with check (auth.uid() = user_id);
create policy "challenge_results_update_own" on public.challenge_quarter_results for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists challenge_runs_user_idx on public.challenge_runs(user_id);
create index if not exists challenge_results_run_idx on public.challenge_quarter_results(run_id);
