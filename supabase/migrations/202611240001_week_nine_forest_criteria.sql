-- Week 9: Forest Impact and Criterion Filter.
-- Pool IDs and correct answers are defined here as the trusted scoring source.

create or replace function public.week9_question_category(question_id text)
returns text language sql immutable set search_path = public as $$
  select case
    when question_id between 'ec01' and 'ec05' then 'ecology'
    when question_id between 'mg01' and 'mg05' then 'management'
    when question_id between 'rn01' and 'rn05' then 'renewal'
    when question_id between 'in01' and 'in05' then 'industry'
    when question_id between 'cm01' and 'cm05' then 'community'
    when question_id between 'cr01' and 'cr05' then case question_id when 'cr01' then 'relevance' when 'cr02' then 'coverage' when 'cr03' then 'measurability' when 'cr04' then 'measurability' else 'duplication' end
    when question_id between 'cr06' and 'cr10' then case question_id when 'cr06' then 'relevance' when 'cr07' then 'coverage' when 'cr08' then 'measurability' when 'cr09' then 'duplication' else 'minimality' end
    when question_id between 'cr11' and 'cr15' then case question_id when 'cr11' then 'relevance' when 'cr12' then 'coverage' when 'cr13' then 'measurability' when 'cr14' then 'duplication' else 'minimality' end
    when question_id between 'cr16' and 'cr20' then case question_id when 'cr16' then 'relevance' when 'cr17' then 'coverage' when 'cr18' then 'measurability' when 'cr19' then 'duplication' else 'minimality' end
    when question_id between 'cr21' and 'cr25' then case question_id when 'cr21' then 'relevance' when 'cr22' then 'coverage' when 'cr23' then 'measurability' when 'cr24' then 'duplication' else 'minimality' end
    else null
  end;
$$;

create or replace function public.week9_question_answer(question_id text)
returns text language sql immutable set search_path = public as $$
  select case question_id
    when 'ec01' then 'health' when 'ec02' then 'health' when 'ec03' then 'health' when 'ec04' then 'health' when 'ec05' then 'health'
    when 'mg01' then 'harvest' when 'mg02' then 'harvest' when 'mg03' then 'harvest' when 'mg04' then 'harvest' when 'mg05' then 'harvest'
    when 'rn01' then 'nursery' when 'rn02' then 'nursery' when 'rn03' then 'nursery' when 'rn04' then 'nursery' when 'rn05' then 'nursery'
    when 'in01' then 'industry' when 'in02' then 'industry' when 'in03' then 'industry' when 'in04' then 'industry' when 'in05' then 'industry'
    when 'cm01' then 'economy' when 'cm02' then 'community' when 'cm03' then 'community' when 'cm04' then 'community' when 'cm05' then 'community'
    when 'cr01' then 'accept' when 'cr02' then 'reject' when 'cr03' then 'accept' when 'cr04' then 'reject' when 'cr05' then 'reject'
    when 'cr06' then 'accept' when 'cr07' then 'reject' when 'cr08' then 'accept' when 'cr09' then 'reject' when 'cr10' then 'accept'
    when 'cr11' then 'reject' when 'cr12' then 'accept' when 'cr13' then 'reject' when 'cr14' then 'reject' when 'cr15' then 'reject'
    when 'cr16' then 'accept' when 'cr17' then 'reject' when 'cr18' then 'accept' when 'cr19' then 'reject' when 'cr20' then 'accept'
    when 'cr21' then 'reject' when 'cr22' then 'accept' when 'cr23' then 'reject' when 'cr24' then 'reject' when 'cr25' then 'accept'
    else null
  end;
$$;

create or replace function public.week9_hash(value text)
returns bigint language plpgsql immutable set search_path = public as $$
declare h bigint := 2166136261; i int;
begin
  for i in 1..length(value) loop
    h := ((h # ascii(substr(value, i, 1))::bigint) * 16777619) & 4294967295;
  end loop;
  return h;
end;
$$;

create or replace function public.week9_expected_question_ids(seed text, target_module int)
returns text[] language plpgsql immutable set search_path = public as $$
declare
  categories text[] := case when target_module = 1 then array['ecology','management','renewal','industry','community'] else array['relevance','coverage','measurability','duplication','minimality'] end;
  all_ids text[] := case when target_module = 1 then array['ec01','ec02','ec03','ec04','ec05','mg01','mg02','mg03','mg04','mg05','rn01','rn02','rn03','rn04','rn05','in01','in02','in03','in04','in05','cm01','cm02','cm03','cm04','cm05'] else array['cr01','cr02','cr03','cr04','cr05','cr06','cr07','cr08','cr09','cr10','cr11','cr12','cr13','cr14','cr15','cr16','cr17','cr18','cr19','cr20','cr21','cr22','cr23','cr24','cr25'] end;
  category_name text;
  desired_answer text;
  accept_count int := 2 + (public.week9_hash(seed || ':accept-count') % 2)::int;
  accepted_categories text[] := array[]::text[];
  decision_category text;
  result text[] := array[]::text[];
  selected_id text;
begin
  if target_module = 2 then
    for decision_category in
      select category from unnest(array['relevance','coverage','measurability','minimality']) as choices(category)
      order by public.week9_hash(seed || ':decision:' || category), category
      limit accept_count
    loop accepted_categories := array_append(accepted_categories, decision_category); end loop;
  end if;
  foreach category_name in array categories loop
    desired_answer := case when target_module = 1 then null
      when category_name = 'duplication' or not (category_name = any(accepted_categories)) then 'reject' else 'accept' end;
    select question_id into selected_id from unnest(all_ids) as pool(question_id)
      where public.week9_question_category(question_id) = category_name
        and (desired_answer is null or public.week9_question_answer(question_id) = desired_answer)
      order by public.week9_hash(seed || ':' || category_name || ':' || question_id), question_id
      limit 1;
    if selected_id is null then return null; end if;
    result := array_append(result, selected_id);
  end loop;
  return result;
end;
$$;

create or replace function public.week9_module_score_v1(payload jsonb)
returns int language plpgsql stable security definer set search_path = public as $$
declare
  game_id text := payload ->> 'gameId';
  selected jsonb := payload -> 'selectedQuestionIds';
  answers jsonb := payload -> 'answers';
  expected_game text;
  selected_id text;
  answer jsonb;
  idx int := 0;
  result int := 0;
  expected_categories int;
  accept_count int;
  module_number int;
  seed_parts text[];
  expected_ids text[];
begin
  if game_id = 'week-9-forest-impact-v1' then expected_game := 'forest'; module_number := 1;
  elsif game_id = 'week-9-criterion-filter-v1' then expected_game := 'criteria'; module_number := 2;
  else return 0; end if;
  if jsonb_typeof(selected) is distinct from 'array' or jsonb_array_length(selected) <> 5
    or jsonb_typeof(answers) is distinct from 'array' or jsonb_array_length(answers) > 5 then return 0; end if;
  if (select count(distinct value) from jsonb_array_elements_text(selected)) <> 5
    or exists (select 1 from jsonb_array_elements_text(selected) item(value)
      where public.week9_question_category(item.value) is null
        or (expected_game = 'forest' and left(item.value, 2) = 'cr')
        or (expected_game = 'criteria' and left(item.value, 2) <> 'cr')) then return 0; end if;
  if jsonb_typeof(payload -> 'seedKey') is distinct from 'string' then return 0; end if;
  seed_parts := string_to_array(payload ->> 'seedKey', ':');
  if coalesce(array_length(seed_parts, 1), 0) <> 6
    or seed_parts[4] <> '9' or seed_parts[5] <> module_number::text
    or seed_parts[1] !~ '^[0-9a-fA-F-]{36}$' or seed_parts[2] !~ '^[0-9a-fA-F-]{36}$'
    or seed_parts[6] !~ '^[0-9]+$' then return 0; end if;
  if not exists (
    select 1 from public.sessions session
    join public.students student on student.session_id = session.id
    where session.id = seed_parts[1]::uuid and student.id = seed_parts[2]::uuid
      and student.student_number = seed_parts[3]
      and session.selected_week = 9 and session.current_module = module_number
      and session.current_run_number = seed_parts[6]::bigint and session.is_module_started
  ) then return 0; end if;
  expected_ids := public.week9_expected_question_ids(payload ->> 'seedKey', module_number);
  if selected <> to_jsonb(expected_ids) then return 0; end if;
  select count(distinct public.week9_question_category(value)) into expected_categories
    from jsonb_array_elements_text(selected);
  if expected_categories <> 5 then return 0; end if;
  if expected_game = 'criteria' then
    select count(*) into accept_count from jsonb_array_elements_text(selected) item(value)
      where public.week9_question_answer(item.value) = 'accept';
    if accept_count not between 2 and 3 then return 0; end if;
  end if;
  for answer in select value from jsonb_array_elements(answers) loop
    idx := idx + 1;
    selected_id := selected ->> (idx - 1);
    if jsonb_typeof(answer) is distinct from 'object'
      or answer ->> 'questionId' is distinct from selected_id
      or public.week9_question_answer(selected_id) is null then return 0; end if;
    if answer ->> 'choice' = public.week9_question_answer(selected_id) then result := result + 20; end if;
  end loop;
  return greatest(0, least(result, 100));
exception when others then return 0;
end;
$$;

-- Bind the seed to the authenticated RPC arguments, never to client-provided
-- identity fields. Drafts keep the same trusted seed for later finalization.
do $$
declare current_definition text; updated_definition text; ownership_check text;
begin
  ownership_check := E'if target_student.id is null then\n    raise exception ''Student does not belong to this session'';\n  end if;';
  current_definition := pg_get_functiondef('public.submit_module_once(uuid,uuid,int,int,bigint,int,jsonb,int)'::regprocedure);
  if current_definition !~ 'week9-trusted-seed' then
    updated_definition := replace(current_definition, ownership_check,
      ownership_check || E'\n\n  -- week9-trusted-seed\n  if target_week_id = 9 and target_module_id in (1,2) then\n    new_payload := jsonb_set(coalesce(new_payload, ''{}''::jsonb), ''{seedKey}'', to_jsonb(format(''%s:%s:%s:9:%s:%s'', target_session_id, target_student_id, target_student.student_number, target_module_id, expected_run_number)), true);\n    bounded_score := public.validated_module_score(target_week_id, target_module_id, new_payload, new_score);\n    if jsonb_typeof(new_payload -> ''answers'') is distinct from ''array'' then raise exception ''Invalid Week 9 answer list''; end if;\n    select payload into previous_payload from public.module_drafts where session_id = target_session_id and student_number = target_student.student_number and week_id = target_week_id and module_id = target_module_id and run_number = expected_run_number for update;\n    if previous_payload is null and jsonb_array_length(new_payload -> ''answers'') > 0 then raise exception ''Week 9 responses must be confirmed in a draft before final submission''; end if;\n    if previous_payload is not null then\n      previous_answers := previous_payload -> ''answers'';\n      next_answers := new_payload -> ''answers'';\n      if jsonb_typeof(previous_answers) is distinct from ''array'' or previous_payload -> ''selectedQuestionIds'' is distinct from new_payload -> ''selectedQuestionIds'' or jsonb_array_length(next_answers) < jsonb_array_length(previous_answers) or jsonb_array_length(next_answers) > jsonb_array_length(previous_answers) + 1 then raise exception ''Week 9 response replay rejected''; end if;\n      for answer_index in 0..jsonb_array_length(previous_answers) - 1 loop\n        if previous_answers -> answer_index is distinct from next_answers -> answer_index then raise exception ''Week 9 response replay rejected''; end if;\n      end loop;\n    end if;\n  end if;');
    updated_definition := replace(updated_definition,
      'bounded_score := public.validated_module_score(target_week_id, target_module_id, new_payload, new_score);',
      'bounded_score := public.week9_module_score_v1(new_payload);');
    updated_definition := replace(updated_definition,
      '  target_student public.students%rowtype;' || E'\n' || '  created_submission public.submissions%rowtype;',
      '  target_student public.students%rowtype;' || E'\n' || '  previous_payload jsonb;' || E'\n' || '  previous_answers jsonb;' || E'\n' || '  next_answers jsonb;' || E'\n' || '  answer_index int;' || E'\n' || '  created_submission public.submissions%rowtype;');
    if updated_definition = current_definition or updated_definition !~ 'week9-trusted-seed' or updated_definition !~ 'bounded_score := public.week9_module_score_v1' then raise exception 'Could not bind Week 9 submission identity'; end if;
    execute updated_definition;
  end if;

  current_definition := pg_get_functiondef('public.save_module_draft(uuid,uuid,int,int,bigint,int,jsonb,int,int,bigint)'::regprocedure);
  if current_definition !~ 'week9-trusted-seed' then
    updated_definition := replace(current_definition, ownership_check,
      ownership_check || E'\n\n  -- week9-trusted-seed\n  if target_week_id = 9 and target_module_id in (1,2) then\n    new_payload := jsonb_set(coalesce(new_payload, ''{}''::jsonb), ''{seedKey}'', to_jsonb(format(''%s:%s:%s:9:%s:%s'', target_session_id, target_student_id, target_student.student_number, target_module_id, expected_run_number)), true);\n    if jsonb_typeof(new_payload -> ''answers'') is distinct from ''array'' then return jsonb_build_object(''saved'', false, ''reason'', ''invalid-week9-answers''); end if;\n    new_score := public.week9_module_score_v1(new_payload);\n    select payload into previous_payload from public.module_drafts where session_id = target_session_id and student_number = target_student.student_number and week_id = target_week_id and module_id = target_module_id and run_number = expected_run_number for update;\n    next_answers := new_payload -> ''answers'';\n    if previous_payload is null and jsonb_array_length(next_answers) > 1 then return jsonb_build_object(''saved'', false, ''reason'', ''invalid-week9-replay''); end if;\n    if previous_payload is not null then\n      previous_answers := previous_payload -> ''answers'';\n      if jsonb_typeof(previous_answers) is distinct from ''array'' or previous_payload -> ''selectedQuestionIds'' is distinct from new_payload -> ''selectedQuestionIds'' or jsonb_array_length(next_answers) < jsonb_array_length(previous_answers) or jsonb_array_length(next_answers) > jsonb_array_length(previous_answers) + 1 then return jsonb_build_object(''saved'', false, ''reason'', ''invalid-week9-replay''); end if;\n      for answer_index in 0..jsonb_array_length(previous_answers) - 1 loop\n        if previous_answers -> answer_index is distinct from next_answers -> answer_index then return jsonb_build_object(''saved'', false, ''reason'', ''invalid-week9-replay''); end if;\n      end loop;\n    end if;\n  end if;');
    updated_definition := replace(updated_definition,
      '  target_student public.students%rowtype;' || E'\n' || 'begin',
      '  target_student public.students%rowtype;' || E'\n' || '  previous_payload jsonb;' || E'\n' || '  previous_answers jsonb;' || E'\n' || '  next_answers jsonb;' || E'\n' || '  answer_index int;' || E'\n' || 'begin');
    if updated_definition = current_definition or updated_definition !~ 'week9-trusted-seed' or updated_definition !~ 'new_score := public.week9_module_score_v1' then raise exception 'Could not bind Week 9 draft identity'; end if;
    execute updated_definition;
  end if;
end;
$$;

-- Permit only Modules 1 and 2 when the teacher starts Week 9.
do $$
declare current_definition text; updated_definition text;
begin
  current_definition := pg_get_functiondef('public.start_session_module(uuid,int)'::regprocedure);
  if current_definition !~ 'selected_week = 9' then
    updated_definition := replace(current_definition,
      'or (target_session.selected_week = 8 and target_module_id > 2)',
      'or (target_session.selected_week = 8 and target_module_id > 2)' || E'\n    or (target_session.selected_week = 9 and target_module_id > 2)');
    updated_definition := replace(updated_definition,
      'target_session.selected_week not in (1,3,4,5,6,7,8)',
      'target_session.selected_week not in (1,3,4,5,6,7,8,9)');
    if updated_definition = current_definition or updated_definition !~ 'selected_week = 9' or updated_definition !~ 'not in \(1,3,4,5,6,7,8,9\)' then raise exception 'Could not add Week 9 module start support'; end if;
    execute updated_definition;
  end if;
end;
$$;

-- Recalculate Week 9 draft scores during atomic teacher finalization. Never
-- trust the score cached in the student's draft for these two games.
do $$
declare
  current_definition text;
  updated_definition text;
  expected_score_projection text;
  week9_score_projection text;
  expected_fallback_projection text;
  score_projection_count int;
  fallback_projection_count int;
  week9_score_call_count int;
begin
  current_definition := pg_get_functiondef('public.finish_session_module(uuid,bigint)'::regprocedure);
  if current_definition !~ 'week9_module_score_v1' then
    expected_score_projection := 'public.validated_module_score(draft.week_id, draft.module_id, draft.payload, draft.score) as score';
    score_projection_count := (length(current_definition) - length(replace(current_definition, expected_score_projection, ''))) / length(expected_score_projection);
    if score_projection_count <> 1 then
      raise exception 'Expected exactly one validated draft score projection in finish_session_module; found %', score_projection_count;
    end if;

    week9_score_projection := 'case when draft.week_id = 9 and draft.module_id in (1,2) then public.week9_module_score_v1(coalesce(draft.payload, ''{}''::jsonb)) else public.validated_module_score(draft.week_id, draft.module_id, draft.payload, draft.score) end as score';
    expected_fallback_projection := 'else public.validated_module_score(draft.week_id, draft.module_id, draft.payload, draft.score) end as score';
    updated_definition := replace(current_definition, expected_score_projection, week9_score_projection);
    fallback_projection_count := (length(updated_definition) - length(replace(updated_definition, expected_fallback_projection, ''))) / length(expected_fallback_projection);
    week9_score_call_count := (length(updated_definition) - length(replace(updated_definition, 'public.week9_module_score_v1(', ''))) / length('public.week9_module_score_v1(');
    if updated_definition = current_definition
      or fallback_projection_count <> 1
      or week9_score_call_count <> 1
    then
      raise exception 'Could not add Week 9 score projection while preserving existing validated scoring';
    end if;
    execute updated_definition;
  end if;
end;
$$;

do $$
declare forest jsonb; expected_forest text[]; expected_criteria text[];
begin
  expected_forest := public.week9_expected_question_ids('session:student:student-number:9:1:1', 1);
  expected_criteria := public.week9_expected_question_ids('session:student:student-number:9:2:1', 2);
  if cardinality(expected_forest) <> 5 or cardinality(expected_criteria) <> 5 then raise exception 'Week 9 seeded pool selection failed'; end if;
  if (select count(distinct public.week9_question_category(question_id)) from unnest(expected_forest) as pool(question_id)) <> 5 then raise exception 'Week 9 Forest category balance failed'; end if;
  if (select count(*) from unnest(expected_criteria) as pool(question_id) where public.week9_question_answer(question_id) = 'accept') not between 2 and 3 then raise exception 'Week 9 Criterion decision balance failed'; end if;
  forest := '{"gameId":"week-9-forest-impact-v1","selectedQuestionIds":["ec01","mg01","rn01","in01","cm01"],"answers":[]}'::jsonb;
  if public.week9_module_score_v1(forest) <> 0 then raise exception 'Week 9 missing seed context must score zero'; end if;
end;
$$;

revoke all on function public.week9_question_category(text) from public, anon, authenticated;
revoke all on function public.week9_question_answer(text) from public, anon, authenticated;
revoke all on function public.week9_hash(text) from public, anon, authenticated;
revoke all on function public.week9_expected_question_ids(text,int) from public, anon, authenticated;
revoke all on function public.week9_module_score_v1(jsonb) from public, anon, authenticated;
grant execute on function public.week9_question_category(text) to service_role;
grant execute on function public.week9_question_answer(text) to service_role;
grant execute on function public.week9_hash(text) to service_role;
grant execute on function public.week9_expected_question_ids(text,int) to service_role;
grant execute on function public.week9_module_score_v1(jsonb) to service_role;
