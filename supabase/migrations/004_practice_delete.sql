-- v9.5: allow students to delete only their own Practice game.
-- Assessment deletion remains prohibited.

grant delete on public.games to authenticated;

drop policy if exists games_own_practice_delete on public.games;
create policy games_own_practice_delete
on public.games
for delete
to authenticated
using (
  (select auth.uid()) = user_id
  and mode = 'practice'
);
