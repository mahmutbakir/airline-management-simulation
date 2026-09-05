create or replace function public.add_assessment_activity_time(p_game_id uuid,p_seconds int)
returns void language plpgsql security definer set search_path='' as $$
declare v_uid uuid := (select auth.uid());
begin
 if v_uid is null then raise exception 'Unauthenticated'; end if;
 if p_seconds<1 or p_seconds>120 then raise exception 'Invalid activity increment'; end if;
 update public.games set active_seconds=active_seconds+p_seconds,updated_at=now()
 where id=p_game_id and user_id=v_uid and mode='assessment' and status in ('setup','active');
end $$;
revoke execute on function public.add_assessment_activity_time(uuid,int) from public;
grant execute on function public.add_assessment_activity_time(uuid,int) to authenticated;
