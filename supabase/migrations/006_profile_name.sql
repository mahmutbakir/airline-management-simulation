-- Store student name and surname in profiles
alter table public.profiles
add column if not exists name text;

-- Keep profile name synchronized from Auth metadata for new users
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path=''
as $$
begin
  insert into public.profiles(id,email,name)
  values(
    new.id,
    coalesce(new.email,''),
    nullif(trim(new.raw_user_meta_data->>'name'),'')
  )
  on conflict(id) do update
  set
    email=excluded.email,
    name=coalesce(excluded.name,public.profiles.name);

  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert or update of email on auth.users
for each row
execute function public.handle_new_user();