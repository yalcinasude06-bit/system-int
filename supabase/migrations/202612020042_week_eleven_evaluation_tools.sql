-- Week 11: server-validated Investment Scale and Quality Gate games.

create or replace function public.week11_investment_scale_score_v1(payload jsonb)
returns int language plpgsql immutable set search_path = public as $$
declare
  attempt jsonb; position int; result int := 0;
  expected_ids text[] := array['IS1','IS2','IS3','IS4','IS5'];
  expected_years int[] := array[6,7,6,6,5];
  selected_year int;
begin
  if payload ->> 'gameId' is distinct from 'week-11-investment-scale-v1' or jsonb_typeof(payload -> 'attempts') <> 'array' then return 0; end if;
  for attempt, position in select value, ordinality::int from jsonb_array_elements(payload -> 'attempts') with ordinality loop
    exit when position > 5;
    if jsonb_typeof(attempt) <> 'object' or attempt ->> 'caseId' is distinct from expected_ids[position] or coalesce(attempt ->> 'selectedYear','') !~ '^[0-9]+$' then continue; end if;
    selected_year := (attempt ->> 'selectedYear')::int;
    if selected_year = expected_years[position] then result := result + 20; end if;
  end loop;
  return greatest(0, least(result,100));
exception when others then return 0;
end;
$$;

create or replace function public.week11_quality_gate_score_v1(payload jsonb)
returns int language plpgsql immutable set search_path = public as $$
declare
  attempt jsonb; position int; result int := 0;
  expected_ids text[] := array['QG1','QG2','QG3','QG4','QG5'];
  expected_lines text[] := array['B','A','A','B','A'];
begin
  if payload ->> 'gameId' is distinct from 'week-11-quality-gate-v1' or jsonb_typeof(payload -> 'attempts') <> 'array' then return 0; end if;
  for attempt, position in select value, ordinality::int from jsonb_array_elements(payload -> 'attempts') with ordinality loop
    exit when position > 5;
    if jsonb_typeof(attempt) = 'object' and attempt ->> 'caseId' = expected_ids[position] and attempt ->> 'selectedLine' = expected_lines[position] then result := result + 20; end if;
  end loop;
  return greatest(0, least(result,100));
exception when others then return 0;
end;
$$;

-- Patch the current server score router instead of redefining its older body.
-- This preserves Week 9 and any concurrently-added Week 10 routes.
do $$
declare
  current_definition text;
  updated_definition text;
  fallback constant text := 'else greatest(0, least(coalesce(claimed_score, 0), public.module_score_cap(target_week_id, target_module_id)))';
  week11_routes constant text := $routes$when target_week_id = 11 and target_module_id = 1 and new_payload ->> 'gameId' = 'week-11-investment-scale-v1' then public.week11_investment_scale_score_v1(coalesce(new_payload,'{}'::jsonb))
    when target_week_id = 11 and target_module_id = 1 then 0
    when target_week_id = 11 and target_module_id = 2 and new_payload ->> 'gameId' = 'week-11-quality-gate-v1' then public.week11_quality_gate_score_v1(coalesce(new_payload,'{}'::jsonb))
    when target_week_id = 11 and target_module_id = 2 then 0
    $routes$;
begin
  current_definition := pg_get_functiondef('public.validated_module_score(int,int,jsonb,int)'::regprocedure);
  if current_definition like '%week-11-investment-scale-v1%' then return; end if;
  if (length(current_definition)-length(replace(current_definition,fallback,'')))/length(fallback) <> 1 then
    raise exception 'Could not identify the validated_module_score fallback safely';
  end if;
  updated_definition := replace(current_definition,fallback,week11_routes || fallback);
  if updated_definition = current_definition or updated_definition not like '%week-11-quality-gate-v1%' then
    raise exception 'Could not add Week 11 score routes safely';
  end if;
  execute updated_definition;
end;
$$;

-- Add the Week 11 gate to the current start function without replacing the
-- Week 9/10 conditions already installed by other migrations.
do $$
declare
  current_definition text;
  updated_definition text;
  unsupported_guard text;
  expanded_guard text;
begin
  current_definition := pg_get_functiondef('public.start_session_module(uuid,int)'::regprocedure);
  if current_definition ~ 'selected_week\s*=\s*11' then return; end if;
  unsupported_guard := substring(current_definition from 'target_session\.selected_week not in \([0-9, ]+\)');
  if unsupported_guard is null then raise exception 'Could not identify current module-start week guard'; end if;
  expanded_guard := regexp_replace(unsupported_guard,'\)$',',11)');
  updated_definition := replace(current_definition,
    'or (' || unsupported_guard || ')',
    'or (target_session.selected_week = 11 and target_module_id > 2)' || E'\n    or (' || expanded_guard || ')');
  if updated_definition = current_definition or updated_definition not like '%selected_week = 11%' then
    raise exception 'Could not add Week 11 module-start support safely';
  end if;
  execute updated_definition;
end;
$$;

do $$
declare
  investment jsonb := '{"gameId":"week-11-investment-scale-v1","attempts":[{"caseId":"IS1","selectedYear":6},{"caseId":"IS2","selectedYear":7},{"caseId":"IS3","selectedYear":6},{"caseId":"IS4","selectedYear":6},{"caseId":"IS5","selectedYear":5}]}'::jsonb;
  quality jsonb := '{"gameId":"week-11-quality-gate-v1","attempts":[{"caseId":"QG1","selectedLine":"B"},{"caseId":"QG2","selectedLine":"A"},{"caseId":"QG3","selectedLine":"A"},{"caseId":"QG4","selectedLine":"B"},{"caseId":"QG5","selectedLine":"A"}]}'::jsonb;
begin
  if public.week11_investment_scale_score_v1(investment) <> 100 then raise exception 'Week 11 investment perfect-score check failed'; end if;
  if public.week11_quality_gate_score_v1(quality) <> 100 then raise exception 'Week 11 quality perfect-score check failed'; end if;
  if public.validated_module_score(11,1,investment,0) <> 100 then raise exception 'Week 11 Module 1 routing failed'; end if;
  if public.validated_module_score(11,2,quality,0) <> 100 then raise exception 'Week 11 Module 2 routing failed'; end if;
  if pg_get_functiondef('public.finish_session_module(uuid,bigint)'::regprocedure) ~* 'selected_week\s*=\s*11' then raise exception 'Week 11 speed bonus must remain enabled'; end if;
end;
$$;

revoke all on function public.week11_investment_scale_score_v1(jsonb) from public,anon,authenticated;
revoke all on function public.week11_quality_gate_score_v1(jsonb) from public,anon,authenticated;
revoke all on function public.validated_module_score(int,int,jsonb,int) from public,anon,authenticated;
grant execute on function public.week11_investment_scale_score_v1(jsonb) to service_role;
grant execute on function public.week11_quality_gate_score_v1(jsonb) to service_role;
grant execute on function public.validated_module_score(int,int,jsonb,int) to service_role;
