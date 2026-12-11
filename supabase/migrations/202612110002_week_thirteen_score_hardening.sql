-- Forward-only Week 13 validation hardening. Do not replay 202612110001.
create or replace function public.week13_design_score(payload jsonb)
returns int language plpgsql immutable set search_path = public as $$
declare
  attempts jsonb; item jsonb; choice jsonb; i int := 0; total int := 0;
  wheel int; motor int; body int;
  task_ids text[] := array['soft-sand','rocky-load','asphalt-load','steep-hill','wet-ground'];
begin
  if jsonb_typeof(payload) is distinct from 'object' or jsonb_typeof(payload->'gameId') is distinct from 'string'
    or payload->>'gameId' is distinct from 'week-13-design-and-test-v1' then return 0; end if;
  attempts := payload->'attempts';
  if jsonb_typeof(attempts) is distinct from 'array' then return 0; end if;
  if jsonb_array_length(attempts) > 5 then return 0; end if;
  for item in select value from jsonb_array_elements(attempts) loop
    if jsonb_typeof(item) is distinct from 'object' or jsonb_typeof(item->'taskId') is distinct from 'string'
      or item->>'taskId' is distinct from task_ids[i+1] then return 0; end if;
    choice := item->'choice';
    if jsonb_typeof(choice) is distinct from 'array' then return 0; end if;
    if jsonb_array_length(choice) <> 3 then return 0; end if;
    if jsonb_typeof(choice->0) <> 'number' or jsonb_typeof(choice->1) <> 'number'
      or jsonb_typeof(choice->2) <> 'number' then return 0; end if;
    if (choice->>0) !~ '^[0-2]$' or (choice->>1) !~ '^[0-2]$'
      or (choice->>2) !~ '^[0-2]$' then return 0; end if;
    wheel := (choice->>0)::int; motor := (choice->>1)::int; body := (choice->>2)::int;
    if (i=0 and wheel=2 and motor=0 and body=0)
      or (i=1 and wheel in (1,2) and motor=2 and body=1)
      or (i=2 and wheel in (0,1) and motor=0 and body=1)
      or (i=3 and wheel in (1,2) and motor=2 and body=0)
      or (i=4 and wheel in (1,2) and motor=1 and body=2) then total := total + 20; end if;
    i := i + 1;
  end loop;
  return total;
exception when others then return 0;
end;
$$;

create or replace function public.week13_time_score(payload jsonb)
returns int language plpgsql immutable set search_path = public as $$
declare
  attempts jsonb; item jsonb; starts jsonb; i int := 0; total int := 0;
  ids text[] := array['small-house','workshop','clinic','school','station'];
  days int; durations int[]; releases int[]; starts_i int[]; ends_i int[];
  j int; valid boolean;
begin
  if jsonb_typeof(payload) is distinct from 'object' or jsonb_typeof(payload->'gameId') is distinct from 'string'
    or payload->>'gameId' is distinct from 'week-13-time-architect-v1' then return 0; end if;
  attempts := payload->'attempts';
  if jsonb_typeof(attempts) is distinct from 'array' then return 0; end if;
  if jsonb_array_length(attempts) > 5 then return 0; end if;
  for item in select value from jsonb_array_elements(attempts) loop
    if jsonb_typeof(item) is distinct from 'object' or jsonb_typeof(item->'caseId') is distinct from 'string'
      or item->>'caseId' is distinct from ids[i+1] then return 0; end if;
    starts := item->'start';
    if jsonb_typeof(starts) is distinct from 'array' then return 0; end if;
    if i=0 then days:=6; durations:=array[2,2,2,2]; releases:=array[0,0,0,0];
    elsif i=1 then days:=7; durations:=array[1,3,2,2]; releases:=array[0,0,0,5];
    elsif i=2 then days:=7; durations:=array[2,2,3,2]; releases:=array[0,0,4,0];
    elsif i=3 then days:=8; durations:=array[2,2,2,3,2]; releases:=array[1,0,0,0,0];
    else days:=7; durations:=array[1,2,3,2,2]; releases:=array[0,0,4,0,0]; end if;
    if jsonb_array_length(starts) <> array_length(durations,1) then return 0; end if;
    starts_i := array[]::int[]; ends_i := array[]::int[]; valid := true;
    for j in 0..array_length(durations,1)-1 loop
      if jsonb_typeof(starts->j) <> 'number' or (starts->>j) !~ '^(0|[1-9][0-9]*)$' then return 0; end if;
      starts_i := starts_i || (starts->>j)::int;
      ends_i := ends_i || ((starts->>j)::int + durations[j+1]);
      if starts_i[j+1] > days-durations[j+1] then return 0; end if;
      if starts_i[j+1] < releases[j+1] then valid := false; end if;
    end loop;
    if starts_i[2]<ends_i[1] or starts_i[3]<ends_i[2] or starts_i[4]<ends_i[2] then valid:=false; end if;
    if array_length(durations,1)=5 and (starts_i[5]<ends_i[1]
      or (starts_i[5]<ends_i[3] and starts_i[3]<ends_i[5])) then valid:=false; end if;
    if valid then total:=total+20; end if;
    i := i+1;
  end loop;
  return total;
exception when others then return 0;
end;
$$;

revoke all on function public.week13_design_score(jsonb) from public, anon, authenticated;
revoke all on function public.week13_time_score(jsonb) from public, anon, authenticated;
grant execute on function public.week13_design_score(jsonb) to service_role;
grant execute on function public.week13_time_score(jsonb) to service_role;

do $$
declare definition text; updated text;
begin
  definition := pg_get_functiondef('public.start_session_module(uuid,int)'::regprocedure);
  if definition !~ 'selected_week\s*=\s*13\s+and\s+target_module_id\s*>\s*2' then
    updated := regexp_replace(definition,
      'or\s*\(target_session\.selected_week\s+not\s+in\s*\(',
      'or (target_session.selected_week = 13 and target_module_id > 2)' || E'\n    ' || 'or (target_session.selected_week not in (', 'i');
    if updated = definition then raise exception 'Week 13 module guard insertion point not found'; end if;
    execute updated;
  end if;
  definition := pg_get_functiondef('public.validated_module_score(int,int,jsonb,int)'::regprocedure);
  if definition !~ 'week13_design_score' or definition !~ 'week13_time_score' then
    raise exception 'Week 13 score dispatcher is missing';
  end if;
end;
$$;
