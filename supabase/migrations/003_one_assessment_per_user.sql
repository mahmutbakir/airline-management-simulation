-- v9.1: enforce one Assessment game per student account, ever.
-- Existing Assessment records are preserved.

drop index if exists public.one_active_assessment_per_user;

create unique index if not exists one_assessment_per_user
on public.games(user_id)
where mode = 'assessment';
