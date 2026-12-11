-- Week 13 server-side score validation and live-session activation.
create or replace function public.week13_design_score(payload jsonb)
returns int language plpgsql immutable set search_path = public as $$
declare attempts jsonb := coalesce(payload->'attempts','[]'::jsonb); item jsonb; choice jsonb; i int := 0; total int := 0; wheel int; motor int; body int;
begin
  if payload->>'gameId' <> 'week-13-design-and-test-v1' or jsonb_typeof(attempts) <> 'array' or jsonb_array_length(attempts) > 5 then return 0; end if;
  for item in select value from jsonb_array_elements(attempts) loop
    if item->>'taskId' <> (array['soft-sand','rocky-load','asphalt-load','steep-hill','wet-ground'])[i+1] then return 0; end if;
    choice := item->'choice'; if jsonb_typeof(choice) <> 'array' or jsonb_array_length(choice) <> 3 then return 0; end if;
    wheel := (choice->>0)::int; motor := (choice->>1)::int; body := (choice->>2)::int;
    if wheel not between 0 and 2 or motor not between 0 and 2 or body not between 0 and 2 then return 0; end if;
    if (i=0 and wheel=2 and motor=0 and body=0) or (i=1 and wheel in (1,2) and motor=2 and body=1) or (i=2 and wheel in (0,1) and motor=0 and body=1) or (i=3 and wheel in (1,2) and motor=2 and body=0) or (i=4 and wheel in (1,2) and motor=1 and body=2) then total := total + 20; end if;
    i := i + 1;
  end loop;
  return greatest(0,least(total,100));
exception when others then return 0; end;
$$;

create or replace function public.week13_time_score(payload jsonb)
returns int language plpgsql immutable set search_path = public as $$
declare attempts jsonb := coalesce(payload->'attempts','[]'::jsonb); item jsonb; starts jsonb; i int := 0; total int := 0; cid text; days int; durations int[]; releases int[]; starts_i int[]; ends_i int[]; j int; valid boolean;
begin
  if payload->>'gameId' <> 'week-13-time-architect-v1' or jsonb_typeof(attempts) <> 'array' or jsonb_array_length(attempts) > 5 then return 0; end if;
  for item in select value from jsonb_array_elements(attempts) loop
    cid := item->>'caseId'; starts := item->'start'; if jsonb_typeof(starts)<>'array' then return 0; end if;
    if cid='small-house' then days:=6; durations:=array[2,2,2,2]; releases:=array[0,0,0,0];
    elsif cid='workshop' then days:=7; durations:=array[1,3,2,2]; releases:=array[0,0,0,5];
    elsif cid='clinic' then days:=7; durations:=array[2,2,3,2]; releases:=array[0,0,4,0];
    elsif cid='school' then days:=8; durations:=array[2,2,2,3,2]; releases:=array[1,0,0,0,0];
    elsif cid='station' then days:=7; durations:=array[1,2,3,2,2]; releases:=array[0,0,4,0,0];
    else return 0; end if;
    if jsonb_array_length(starts)<>array_length(durations,1) then return 0; end if;
    starts_i:=array[]::int[]; ends_i:=array[]::int[]; valid:=true;
    for j in 0..array_length(durations,1)-1 loop
      starts_i:=starts_i||((starts->>j)::int); ends_i:=ends_i||((starts->>j)::int+durations[j+1]);
      if (starts->>j)::int<releases[j+1] or (starts->>j)::int<0 or ends_i[j+1]>days then valid:=false; end if;
    end loop;
    if starts_i[2]<ends_i[1] or starts_i[3]<ends_i[2] or starts_i[4]<ends_i[2] then valid:=false; end if;
    if array_length(durations,1)=5 and (starts_i[5]<ends_i[1] or (starts_i[5]<ends_i[3] and starts_i[3]<ends_i[5])) then valid:=false; end if;
    if valid then total:=total+20; end if; i:=i+1;
  end loop; return greatest(0,least(total,100));
exception when others then return 0; end;
$$;

revoke all on function public.week13_design_score(jsonb) from public, anon, authenticated;
revoke all on function public.week13_time_score(jsonb) from public, anon, authenticated;
grant execute on function public.week13_design_score(jsonb) to service_role;
grant execute on function public.week13_time_score(jsonb) to service_role;

do $$
declare definition text; updated text;
begin
  definition := pg_get_functiondef('public.validated_module_score(int,int,jsonb,int)'::regprocedure);
  updated := replace(definition, 'select case', 'select case when target_week_id = 13 and target_module_id = 1 then public.week13_design_score(coalesce(new_payload, ''{}''::jsonb)) when target_week_id = 13 and target_module_id = 2 then public.week13_time_score(coalesce(new_payload, ''{}''::jsonb))');
  if updated = definition then raise exception 'Week 13 score dispatcher insertion point not found'; end if;
  execute updated;
  definition := pg_get_functiondef('public.start_session_module(uuid,int)'::regprocedure);
  updated := replace(definition, 'target_session.selected_week not in (1,3,4,5,6,7,8,9,10,11)', 'target_session.selected_week not in (1,3,4,5,6,7,8,9,10,11,13)');
  if updated = definition then raise exception 'Week 13 session gate insertion point not found'; end if;
  execute updated;
end;
$$;
