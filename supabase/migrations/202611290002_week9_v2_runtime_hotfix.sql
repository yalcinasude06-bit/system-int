-- Week 9 v2 production hotfix.
-- Fixes ambiguous question_id references and labels teacher-created empty
-- submissions so the existing version guard can accept Week 9 auto-finish.
-- No student, draft, score, session, or answer-key rows are changed.

create or replace function public.week9_prepare_student_contract(
  target_session_id uuid, target_student_id uuid, target_module_id int, target_run_number bigint
)
returns public.week9_v2_student_contracts
language plpgsql security definer set search_path = public as $$
declare
  run_version text;
  created public.week9_v2_student_contracts%rowtype;
  selected_pool text;
  selected_ids text[];
  selected_options jsonb := '[]'::jsonb;
  v_question_id text;
  question_index int := 0;
  option_order text[];
begin
  perform pg_advisory_xact_lock(hashtextextended(
    target_session_id::text || ':' || target_student_id::text || ':' || target_module_id::text || ':' || target_run_number::text, 0));
  select run_contract.content_version into run_version
  from public.week9_runs as run_contract
  where run_contract.session_id = target_session_id
    and run_contract.module_id = target_module_id
    and run_contract.run_number = target_run_number;
  if run_version is null then raise exception 'Week 9 run contract not found'; end if;

  select * into created from public.week9_v2_student_contracts as student_contract
  where student_contract.session_id = target_session_id
    and student_contract.student_id = target_student_id
    and student_contract.module_id = target_module_id
    and student_contract.run_number = target_run_number;
  if found then return created; end if;

  if run_version = 'v1' then
    insert into public.week9_v2_student_contracts(session_id, student_id, module_id, run_number, content_version)
    values (target_session_id, target_student_id, target_module_id, target_run_number, 'v1') returning * into created;
    return created;
  end if;

  if target_module_id = 1 then
    select array_agg(chosen.question_id order by chosen.stage_number) into selected_ids
    from (
      select distinct on (answer_key.stage_number)
        answer_key.question_id,
        answer_key.stage_number
      from public.week9_v2_answer_keys as answer_key
      where answer_key.module_id = 1
      order by answer_key.stage_number,
        md5(target_session_id::text || ':' || target_student_id::text || ':9:1:' || target_run_number::text || ':stage:' || answer_key.stage_number::text),
        answer_key.question_id
    ) as chosen;
    foreach v_question_id in array selected_ids loop
      select array_agg(option_item.option_id order by
        md5(target_session_id::text || ':' || target_student_id::text || ':9:1:' || target_run_number::text || ':' || v_question_id || ':' || option_item.option_id),
        option_item.option_id)
      into option_order
      from unnest(array[v_question_id || ':o1', v_question_id || ':o2', v_question_id || ':o3']) as option_item(option_id);
      selected_options := selected_options || jsonb_build_array(to_jsonb(option_order));
    end loop;
    insert into public.week9_v2_student_contracts(session_id, student_id, module_id, run_number, content_version, question_ids, option_ids)
    values (target_session_id, target_student_id, 1, target_run_number, 'v2', selected_ids, selected_options)
    returning * into created;
  else
    select pool_key.pool_id into selected_pool
    from public.week9_v2_answer_keys as pool_key
    where pool_key.module_id = 2
    group by pool_key.pool_id
    order by md5(target_session_id::text || ':' || target_student_id::text || ':9:2:' || target_run_number::text || ':pool:' || pool_key.pool_id),
      pool_key.pool_id
    limit 1;
    select array_agg(answer_key.question_id order by
      md5(target_session_id::text || ':' || target_student_id::text || ':9:2:' || target_run_number::text || ':' || answer_key.question_id),
      answer_key.question_id)
    into selected_ids
    from public.week9_v2_answer_keys as answer_key
    where answer_key.module_id = 2 and answer_key.pool_id = selected_pool;
    insert into public.week9_v2_student_contracts(session_id, student_id, module_id, run_number, content_version, pool_id, question_ids)
    values (target_session_id, target_student_id, 2, target_run_number, 'v2', selected_pool, selected_ids)
    returning * into created;
  end if;
  return created;
end;
$$;

do $$
declare
  current_definition text;
  updated_definition text;
  old_payload_pattern constant text := $pattern$jsonb_build_object\s*\(\s*'completionReason'\s*,\s*'teacher-ended'\s*,\s*'answeredCount'\s*,\s*0\s*,\s*'autoFinalized'\s*,\s*true\s*,\s*'fromDraft'\s*,\s*false\s*\)$pattern$;
  new_payload_expression constant text := $new$(
    jsonb_build_object( 'completionReason', 'teacher-ended', 'answeredCount', 0, 'autoFinalized', true, 'fromDraft', false )
    || case
      when target_session.selected_week = 9 and target_session.current_module = 1 then
        jsonb_build_object('gameId', case when exists (
          select 1 from public.week9_runs as run_contract
          where run_contract.session_id = target_session.id
            and run_contract.module_id = target_session.current_module
            and run_contract.run_number = target_session.current_run_number
            and run_contract.content_version = 'v2'
        ) then 'week-9-forest-impact-v2' else 'week-9-forest-impact-v1' end)
      when target_session.selected_week = 9 and target_session.current_module = 2 then
        jsonb_build_object('gameId', case when exists (
          select 1 from public.week9_runs as run_contract
          where run_contract.session_id = target_session.id
            and run_contract.module_id = target_session.current_module
            and run_contract.run_number = target_session.current_run_number
            and run_contract.content_version = 'v2'
        ) then 'week-9-criterion-filter-v2' else 'week-9-criterion-filter-v1' end)
      else '{}'::jsonb
    end
  ) -- week9_finish_payload_gameid_hotfix
$new$;
  replacement_count int;
begin
  current_definition := pg_get_functiondef('public.finish_session_module(uuid,bigint)'::regprocedure);

  if current_definition like '%week9_finish_payload_gameid_hotfix%' then
    return;
  end if;

  select count(*) into replacement_count
  from regexp_matches(current_definition, old_payload_pattern, 'g') as payload_match;
  if replacement_count <> 1 then
    raise exception 'Expected exactly one Week 9-compatible teacher auto-finish payload in finish_session_module; found %', replacement_count;
  end if;

  updated_definition := regexp_replace(current_definition, old_payload_pattern, new_payload_expression, 'g');
  if updated_definition = current_definition
    or updated_definition not like '%week9_finish_payload_gameid_hotfix%'
    or position('public.week9_module_score_v1' in updated_definition) = 0 then
    raise exception 'Could not safely add version-aware Week 9 auto-finish payload';
  end if;

  execute updated_definition;
end;
$$;
