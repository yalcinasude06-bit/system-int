-- Week 14: validate both five-stage games on the server and enable them in live sessions.
create or replace function public.week14_assembly_score(payload jsonb)
returns int language plpgsql immutable set search_path = public as $$
declare
  attempts jsonb; item jsonb; selection jsonb; i int := 0; total int := 0;
  ids text[] := array['handle','toy','desk','cable','carrier'];
  first_part text[] := array['body','chassis','tray','shell','base'];
  second_part text[] := array['grip','badge','divider','foot','rib'];
  allowed text[];
  a text; b text;
begin
  if jsonb_typeof(payload) is distinct from 'object' or payload->>'gameId' is distinct from 'week-14-assembly-v1' then return 0; end if;
  attempts := payload->'attempts';
  if jsonb_typeof(attempts) is distinct from 'array' or jsonb_array_length(attempts)>5 then return 0; end if;
  for item in select value from jsonb_array_elements(attempts) loop
    if jsonb_typeof(item) is distinct from 'object' or item->>'caseId' is distinct from ids[i+1] then return 0; end if;
    selection := item->'selection';
    if jsonb_typeof(selection) is distinct from 'array' or jsonb_array_length(selection)<>2
      or jsonb_typeof(selection->0) is distinct from 'string' or jsonb_typeof(selection->1) is distinct from 'string' then return 0; end if;
    a:=selection->>0; b:=selection->>1;
    allowed:=case i when 0 then array['body','grip','lid'] when 1 then array['chassis','badge','wheel','axle'] when 2 then array['tray','divider','drawer'] when 3 then array['shell','foot','cover','seal'] else array['base','rib','hinge','lid','latch'] end;
    if a=b or not a=any(allowed) or not b=any(allowed) then return 0; end if;
    if (a=first_part[i+1] and b=second_part[i+1]) or (b=first_part[i+1] and a=second_part[i+1]) then total:=total+20; end if;
    i:=i+1;
  end loop;
  return total;
exception when others then return 0;
end;
$$;

create or replace function public.week14_value_score(payload jsonb)
returns int language plpgsql immutable set search_path = public as $$
declare
  attempts jsonb; item jsonb; selection jsonb; i int := 0; total int := 0;
  ids text[] := array['thermos','lamp','storage','backpack','fan'];
  answers text[] := array['ring','trim','badge','charm','bezel'];
  allowed text[];
  chosen text;
begin
  if jsonb_typeof(payload) is distinct from 'object' or payload->>'gameId' is distinct from 'week-14-value-v1' then return 0; end if;
  attempts := payload->'attempts';
  if jsonb_typeof(attempts) is distinct from 'array' or jsonb_array_length(attempts)>5 then return 0; end if;
  for item in select value from jsonb_array_elements(attempts) loop
    if jsonb_typeof(item) is distinct from 'object' or item->>'caseId' is distinct from ids[i+1] then return 0; end if;
    selection := item->'selection';
    if jsonb_typeof(selection) is distinct from 'array' or jsonb_array_length(selection)<>1
      or jsonb_typeof(selection->0) is distinct from 'string' then return 0; end if;
    chosen:=selection->>0;
    allowed:=case i when 0 then array['ring','wall','handle'] when 1 then array['trim','led','joint','base'] when 2 then array['badge','lid','gasket','body'] when 3 then array['charm','strap','zip','shell'] else array['bezel','guard','blade','motor','stand'] end;
    if not chosen=any(allowed) then return 0; end if;
    if chosen=answers[i+1] then total:=total+20; end if;
    i:=i+1;
  end loop;
  return total;
exception when others then return 0;
end;
$$;

revoke all on function public.week14_assembly_score(jsonb) from public, anon, authenticated;
revoke all on function public.week14_value_score(jsonb) from public, anon, authenticated;
grant execute on function public.week14_assembly_score(jsonb) to service_role;
grant execute on function public.week14_value_score(jsonb) to service_role;

do $$
declare definition text; updated text;
begin
  definition:=pg_get_functiondef('public.validated_module_score(int,int,jsonb,int)'::regprocedure);
  if definition !~ 'week14_assembly_score' then
    updated:=replace(definition,'select case','select case when target_week_id = 14 and target_module_id = 1 then public.week14_assembly_score(coalesce(new_payload, ''{}''::jsonb)) when target_week_id = 14 and target_module_id = 2 then public.week14_value_score(coalesce(new_payload, ''{}''::jsonb))');
    if updated=definition then raise exception 'Week 14 score dispatcher insertion point not found'; end if;
    execute updated;
  end if;
  definition:=pg_get_functiondef('public.start_session_module(uuid,int)'::regprocedure);
  if definition !~ 'selected_week\s*=\s*14\s+and\s+target_module_id\s*>\s*2' then
    updated:=regexp_replace(definition,
      'or\s*\(target_session\.selected_week\s+not\s+in\s*\(',
      'or (target_session.selected_week = 14 and target_module_id > 2)' || E'\n    ' || 'or (target_session.selected_week not in (','i');
    if updated=definition then raise exception 'Week 14 module guard insertion point not found'; end if;
    execute updated;
  end if;
  definition:=pg_get_functiondef('public.start_session_module(uuid,int)'::regprocedure);
  if definition !~ 'selected_week\s+not\s+in\s*\([^)]*14' then
    updated:=regexp_replace(definition,
      '(target_session\.selected_week\s+not\s+in\s*\([^)]*)(\))',
      '\1,14\2','i');
    if updated=definition then raise exception 'Week 14 session gate insertion point not found'; end if;
    execute updated;
  end if;
end;
$$;

do $$
begin
  if public.week14_assembly_score('{"gameId":"week-14-assembly-v1","attempts":[{"caseId":"handle","selection":["grip","body"]}]}'::jsonb)<>20
    or public.week14_assembly_score('{"gameId":"week-14-assembly-v1","attempts":[{"caseId":"handle","selection":["lid","body"]}]}'::jsonb)<>0
    or public.week14_value_score('{"gameId":"week-14-value-v1","attempts":[{"caseId":"thermos","selection":["ring"]}]}'::jsonb)<>20
    or public.week14_value_score('{"gameId":"week-14-value-v1","attempts":[{"caseId":"thermos","selection":["wall"]}]}'::jsonb)<>0
    then raise exception 'Week 14 score smoke test failed'; end if;
end;
$$;
