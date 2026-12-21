-- Preserve the live v1 answer key for existing submissions and drafts.
-- Only new gameId week-14-value-v2 uses the revised five scenarios.
create or replace function public.week14_value_score_v2(payload jsonb)
returns int language plpgsql immutable set search_path = public as $$
declare
  attempts jsonb; item jsonb; selection jsonb; i int := 0; total int := 0;
  ids text[] := array['task-lamp','indoor-box','office-fan','warehouse-light','desktop-labeler'];
  answers text[] := array['wireless','rainSeal','speedBoard','motionSensor','widthAdjust'];
  allowed text[]; chosen text;
begin
  if jsonb_typeof(payload) is distinct from 'object' or payload->>'gameId' is distinct from 'week-14-value-v2' then return 0; end if;
  attempts := payload->'attempts';
  if jsonb_typeof(attempts) is distinct from 'array' or jsonb_array_length(attempts)>5 then return 0; end if;
  for item in select value from jsonb_array_elements(attempts) loop
    if jsonb_typeof(item) is distinct from 'object' or item->>'caseId' is distinct from ids[i+1] then return 0; end if;
    selection := item->'selection';
    if jsonb_typeof(selection) is distinct from 'array' or jsonb_array_length(selection)<>1
      or jsonb_typeof(selection->0) is distinct from 'string' then return 0; end if;
    chosen := selection->>0;
    allowed := case i
      when 0 then array['arm','weightedBase','wireless']
      when 1 then array['rainSeal','lockingLid','innerDivider']
      when 2 then array['guard','speedBoard','fixedMotor']
      when 3 then array['ledDriver','protectiveCover','motionSensor']
      else array['printHead','paperFeed','cutter','widthAdjust'] end;
    if not chosen=any(allowed) then return 0; end if;
    if chosen=answers[i+1] then total:=total+20; end if;
    i:=i+1;
  end loop;
  return total;
exception when others then return 0;
end;
$$;

revoke all on function public.week14_value_score_v2(jsonb) from public, anon, authenticated;
grant execute on function public.week14_value_score_v2(jsonb) to service_role;

do $$
declare definition text; updated text;
begin
  definition:=pg_get_functiondef('public.validated_module_score(int,int,jsonb,int)'::regprocedure);
  if definition !~ 'week14_value_score_v2' then
    updated:=replace(definition,
      'public.week14_value_score(coalesce(new_payload, ''{}''::jsonb))',
      'case when new_payload->>''gameId'' = ''week-14-value-v2'' then public.week14_value_score_v2(coalesce(new_payload, ''{}''::jsonb)) else public.week14_value_score(coalesce(new_payload, ''{}''::jsonb)) end');
    if updated=definition then raise exception 'Week 14 v2 score dispatcher insertion point not found'; end if;
    execute updated;
  end if;
end;
$$;

do $$
begin
  if public.week14_value_score_v2('{"gameId":"week-14-value-v2","attempts":[{"caseId":"task-lamp","selection":["wireless"]}]}'::jsonb)<>20
    or public.week14_value_score_v2('{"gameId":"week-14-value-v2","attempts":[{"caseId":"task-lamp","selection":["arm"]}]}'::jsonb)<>0
    or public.week14_value_score('{"gameId":"week-14-value-v1","attempts":[{"caseId":"thermos","selection":["ring"]}]}'::jsonb)<>20
    then raise exception 'Week 14 v2 score smoke test failed'; end if;
end;
$$;
