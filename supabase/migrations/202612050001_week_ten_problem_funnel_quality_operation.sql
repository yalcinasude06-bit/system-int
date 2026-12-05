-- Week 10 replacement games. Existing Week 10 v1 scoring/contracts remain
-- available for historical submissions and sessions started by older clients.
-- No tables, triggers, policies, or user rows are changed.
do $guard$
begin
  if to_regprocedure('public.week10_module_score(jsonb)') is null
    or to_regprocedure('public.week10_module_score_v1(jsonb)') is not null
    or to_regprocedure('public.get_week10_student_contract(text,uuid)') is null
    or to_regprocedure('public.week10_bind_student_payload(uuid,uuid,text,int,bigint,jsonb)') is null
    or pg_get_functiondef('public.validated_module_score(int,int,jsonb,int)'::regprocedure) not like '%week10_module_score%'
    or pg_get_functiondef('public.start_session_module(uuid,int)'::regprocedure) not like '%selected_week = 10%'
    or pg_get_functiondef('public.start_session_module(uuid,int)'::regprocedure) not like '%selected_week = 11%'
  then raise exception 'Unexpected Week 10/11 database base; refusing replacement migration'; end if;
end;
$guard$;

create or replace function public.week10_v2_pool(target_question_id text, target_module_id int)
returns text language sql immutable set search_path = public as $$
  select case
    when target_module_id = 1 and target_question_id like 'PF-MFG-%' then 'manufacturing'
    when target_module_id = 1 and target_question_id like 'PF-LOG-%' then 'logistics'
    when target_module_id = 1 and target_question_id like 'PF-SVC-%' then 'service'
    when target_module_id = 1 and target_question_id like 'PF-SYS-%' then 'systems'
    when target_module_id = 1 and target_question_id like 'PF-ADM-%' then 'administration'
    when target_module_id = 2 and target_question_id like 'QO-MFG-%' then 'manufacturing'
    when target_module_id = 2 and target_question_id like 'QO-LOG-%' then 'logistics'
    when target_module_id = 2 and target_question_id like 'QO-SVC-%' then 'service'
    when target_module_id = 2 and target_question_id like 'QO-SYS-%' then 'systems'
    when target_module_id = 2 and target_question_id like 'QO-ADM-%' then 'administration'
    else null end;
$$;

create or replace function public.week10_expected_question_ids_v2(target_seed text, target_module_id int)
returns text[] language sql immutable set search_path = public as $$
  with ids(question_id) as (
    values ('PF-MFG-01'),('PF-MFG-02'),('PF-MFG-03'),('PF-MFG-04'),('PF-MFG-05'),
      ('PF-LOG-01'),('PF-LOG-02'),('PF-LOG-03'),('PF-LOG-04'),('PF-LOG-05'),
      ('PF-SVC-01'),('PF-SVC-02'),('PF-SVC-03'),('PF-SVC-04'),('PF-SVC-05'),
      ('PF-SYS-01'),('PF-SYS-02'),('PF-SYS-03'),('PF-SYS-04'),('PF-SYS-05'),
      ('PF-ADM-01'),('PF-ADM-02'),('PF-ADM-03'),('PF-ADM-04'),('PF-ADM-05'),
      ('QO-MFG-01'),('QO-MFG-02'),('QO-MFG-03'),('QO-MFG-04'),('QO-MFG-05'),
      ('QO-LOG-01'),('QO-LOG-02'),('QO-LOG-03'),('QO-LOG-04'),('QO-LOG-05'),
      ('QO-SVC-01'),('QO-SVC-02'),('QO-SVC-03'),('QO-SVC-04'),('QO-SVC-05'),
      ('QO-SYS-01'),('QO-SYS-02'),('QO-SYS-03'),('QO-SYS-04'),('QO-SYS-05'),
      ('QO-ADM-01'),('QO-ADM-02'),('QO-ADM-03'),('QO-ADM-04'),('QO-ADM-05')
  ), chosen as (
    select distinct on (public.week10_v2_pool(ids.question_id, target_module_id))
      public.week10_v2_pool(ids.question_id, target_module_id) as pool_id, ids.question_id
    from ids where public.week10_v2_pool(ids.question_id, target_module_id) is not null
    order by public.week10_v2_pool(ids.question_id, target_module_id),
      md5(coalesce(target_seed,'') || ':' || public.week10_v2_pool(ids.question_id,target_module_id) || ':' || ids.question_id), ids.question_id
  ) select coalesce(array_agg(question_id order by pool_id), '{}'::text[]) from chosen;
$$;

create or replace function public.week10_quality_counts(target_question_id text)
returns int[] language sql immutable set search_path = public as $$
  select case target_question_id
    when 'QO-MFG-01' then array[18,72,26,8,6] when 'QO-MFG-02' then array[40,20,15,15,10]
    when 'QO-MFG-03' then array[30,30,20,10,10] when 'QO-MFG-04' then array[12,28,28,20,12]
    when 'QO-MFG-05' then array[25,25,25,15,10]
    when 'QO-LOG-01' then array[60,15,12,8,5] when 'QO-LOG-02' then array[32,32,16,12,8]
    when 'QO-LOG-03' then array[20,20,20,20,20] when 'QO-LOG-04' then array[55,20,10,10,5]
    when 'QO-LOG-05' then array[45,25,15,10,5]
    when 'QO-SVC-01' then array[50,25,15,7,3] when 'QO-SVC-02' then array[36,26,18,12,8]
    when 'QO-SVC-03' then array[28,28,18,16,10] when 'QO-SVC-04' then array[70,10,8,7,5]
    when 'QO-SVC-05' then array[24,24,24,16,12]
    when 'QO-SYS-01' then array[48,24,16,8,4] when 'QO-SYS-02' then array[35,25,20,12,8]
    when 'QO-SYS-03' then array[40,20,20,10,10] when 'QO-SYS-04' then array[42,22,16,12,8]
    when 'QO-SYS-05' then array[30,30,20,12,8]
    when 'QO-ADM-01' then array[32,24,20,14,10] when 'QO-ADM-02' then array[45,25,15,10,5]
    when 'QO-ADM-03' then array[24,24,20,16,16] when 'QO-ADM-04' then array[52,18,12,10,8]
    when 'QO-ADM-05' then array[30,25,20,15,10] else null end;
$$;

create or replace function public.week10_quality_target(target_question_id text)
returns int language sql immutable set search_path = public as $$
  select case target_question_id
    when 'QO-MFG-01' then 75 when 'QO-MFG-02' then 70 when 'QO-MFG-03' then 75 when 'QO-MFG-04' then 80 when 'QO-MFG-05' then 75
    when 'QO-LOG-01' then 70 when 'QO-LOG-02' then 75 when 'QO-LOG-03' then 80 when 'QO-LOG-04' then 75 when 'QO-LOG-05' then 70
    when 'QO-SVC-01' then 75 when 'QO-SVC-02' then 80 when 'QO-SVC-03' then 75 when 'QO-SVC-04' then 80 when 'QO-SVC-05' then 75
    when 'QO-SYS-01' then 75 when 'QO-SYS-02' then 80 when 'QO-SYS-03' then 75 when 'QO-SYS-04' then 75 when 'QO-SYS-05' then 80
    when 'QO-ADM-01' then 75 when 'QO-ADM-02' then 75 when 'QO-ADM-03' then 80 when 'QO-ADM-04' then 75 when 'QO-ADM-05' then 75
    else null end;
$$;

create or replace function public.week10_quality_score_v2(target_question_id text, category_ids jsonb)
returns int language plpgsql immutable set search_path = public as $$
declare counts int[] := public.week10_quality_counts(target_question_id); target int := public.week10_quality_target(target_question_id);
  total int; selected_total int := 0; selected_count int; min_count int := 0; running int := 0; index_value int; raw_id text; ranked record;
begin
  if counts is null or target is null or jsonb_typeof(category_ids) is distinct from 'array'
    or jsonb_array_length(category_ids) < 1 or jsonb_array_length(category_ids) > 5 then return 0; end if;
  if exists(select 1 from jsonb_array_elements(category_ids) as entry(value) where jsonb_typeof(entry.value) <> 'string')
    or (select count(distinct value) from jsonb_array_elements_text(category_ids) item(value)) <> jsonb_array_length(category_ids) then return 0; end if;
  for raw_id in select value from jsonb_array_elements_text(category_ids) item(value) loop
    if raw_id !~ ('^' || target_question_id || '-C[1-5]$') then return 0; end if;
    index_value := substring(raw_id from '-C([1-5])$')::int;
    selected_total := selected_total + counts[index_value];
  end loop;
  total := (select sum(value) from unnest(counts) item(value)); selected_count := jsonb_array_length(category_ids);
  for ranked in select value as count_value from unnest(counts) item(value) order by value desc loop
    running := running + ranked.count_value; min_count := min_count + 1;
    exit when running * 100 >= target * total;
  end loop;
  if selected_total * 100 >= target * total then return greatest(20, least(100, 100 - 20 * greatest(0, selected_count - min_count))); end if;
  return greatest(0, least(59, round(60::numeric * 100 * selected_total / (target * total))::int));
end;
$$;

create or replace function public.week10_module_score_v2(payload jsonb)
returns int language plpgsql immutable set search_path = public as $$
declare game_id text := payload ->> 'gameId'; module_id int; seed_parts text[]; expected text[]; selected jsonb := payload -> 'selectedQuestionIds'; answers jsonb := payload -> 'answers';
  answer jsonb; question_id text; decisions jsonb; decision jsonb; stage_id text; option_id text; answer_ids text[] := '{}'; seen_stages text[]; selected_value text;
  points int; total_points int := 0; answer_count int := 0; scenario_score int; i int;
begin
  if game_id = 'week-10-problem-funnel-v2' then module_id := 1;
  elsif game_id = 'week-10-quality-operation-v2' then module_id := 2;
  else return 0; end if;
  if jsonb_typeof(payload -> 'seedKey') is distinct from 'string' or jsonb_typeof(selected) is distinct from 'array'
    or jsonb_array_length(selected) <> 5 or jsonb_typeof(answers) is distinct from 'array' or jsonb_array_length(answers) > 5 then return 0; end if;
  seed_parts := string_to_array(payload ->> 'seedKey', ':');
  if coalesce(array_length(seed_parts,1),0) <> 6 or seed_parts[4] <> '10' or seed_parts[5] <> module_id::text
    or seed_parts[1] !~ '^[0-9a-fA-F-]{36}$' or seed_parts[2] !~ '^[0-9a-fA-F-]{36}$' or seed_parts[6] !~ '^[0-9]+$' then return 0; end if;
  expected := public.week10_expected_question_ids_v2(payload ->> 'seedKey', module_id);
  if selected <> to_jsonb(expected) or (select count(distinct value) from jsonb_array_elements_text(selected) item(value)) <> 5 then return 0; end if;
  for answer in select value from jsonb_array_elements(answers) item(value) loop
    if jsonb_typeof(answer) is distinct from 'object' then return 0; end if;
    question_id := answer ->> 'questionId';
    if question_id is null or not question_id = any(expected) or question_id = any(answer_ids) then return 0; end if;
    answer_ids := array_append(answer_ids, question_id); answer_count := answer_count + 1;
    if module_id = 1 then
      decisions := answer -> 'decisions';
      if jsonb_typeof(decisions) is distinct from 'array' or jsonb_array_length(decisions) > 4 then return 0; end if;
      seen_stages := '{}'; scenario_score := 0;
      for decision in select value from jsonb_array_elements(decisions) item(value) loop
        if jsonb_typeof(decision) is distinct from 'object' then return 0; end if;
        stage_id := decision ->> 'stageId'; option_id := decision ->> 'optionId';
        if stage_id not in (question_id || '-S1',question_id || '-S2',question_id || '-S3',question_id || '-S4')
          or option_id not in (stage_id || '-A',stage_id || '-B',stage_id || '-C') or stage_id = any(seen_stages) then return 0; end if;
        seen_stages := array_append(seen_stages,stage_id); if option_id = stage_id || '-A' then scenario_score := scenario_score + 25; end if;
      end loop;
      total_points := total_points + scenario_score;
    else
      if jsonb_typeof(answer -> 'categoryIds') is distinct from 'array' then return 0; end if;
      points := public.week10_quality_score_v2(question_id, answer -> 'categoryIds');
      total_points := total_points + points;
    end if;
  end loop;
  return round(total_points::numeric / 5)::int;
end;
$$;

-- Preserve the deployed v1 scorer byte-for-byte under a private versioned name;
-- the stable entry point dispatches only by explicit gameId.
alter function public.week10_module_score(jsonb) rename to week10_module_score_v1;
create function public.week10_module_score(payload jsonb)
returns int language plpgsql immutable set search_path = public as $$
begin
  if payload ->> 'gameId' in ('week-10-fishbone-complete-v1','week-10-pareto-puzzle-v1') then
    return public.week10_module_score_v1(payload);
  end if;
  if payload ->> 'gameId' in ('week-10-problem-funnel-v2','week-10-quality-operation-v2') then
    return public.week10_module_score_v2(payload);
  end if;
  return 0;
end;
$$;

create or replace function public.week10_bind_student_payload(
  target_session_id uuid, target_student_id uuid, target_student_number text,
  target_module_id int, target_run_number bigint, source_payload jsonb
)
returns jsonb language plpgsql immutable set search_path = public as $$
declare game_id text; trusted_seed text; question_ids text[];
begin
  if target_module_id not in (1,2) then return null; end if;
  game_id := coalesce(source_payload,'{}'::jsonb) ->> 'gameId';
  if (target_module_id = 1 and game_id not in ('week-10-fishbone-complete-v1','week-10-problem-funnel-v2'))
    or (target_module_id = 2 and game_id not in ('week-10-pareto-puzzle-v1','week-10-quality-operation-v2')) then return null; end if;
  trusted_seed := format('%s:%s:%s:10:%s:%s',target_session_id,target_student_id,target_student_number,target_module_id,target_run_number);
  question_ids := case when game_id like '%-v2' then public.week10_expected_question_ids_v2(trusted_seed,target_module_id)
    else public.week10_expected_question_ids(trusted_seed,target_module_id) end;
  if coalesce(array_length(question_ids,1),0) <> 5 then return null; end if;
  return coalesce(source_payload,'{}'::jsonb) || jsonb_build_object('seedKey',trusted_seed,'selectedQuestionIds',to_jsonb(question_ids));
end;
$$;

-- Embed the transaction's cutover time so sessions already started on v1 keep
-- receiving the v1 contract even during the migration-to-frontend rollout gap.
do $contract$
declare cutover_at timestamptz := transaction_timestamp();
begin
  execute replace($ddl$
create or replace function public.get_week10_student_contract_v2(target_pin text, target_student_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare session_row public.sessions%rowtype; student_row public.students%rowtype; trusted_seed text; question_ids text[]; game_id text; prior_game_id text;
  answer_key jsonb; optimal_ids jsonb;
begin
  select * into session_row from public.sessions where pin_code = btrim(coalesce(target_pin,'')) and is_active;
  if session_row.id is null then raise exception 'Session was not found'; end if;
  if session_row.selected_week <> 10 or session_row.current_module not in (1,2) or session_row.current_run_number < 1
    or (not session_row.is_module_started and session_row.module_stage < 3) then raise exception 'Week 10 module contract is not available'; end if;
  select * into student_row from public.students where id = target_student_id and session_id = session_row.id;
  if student_row.id is null then raise exception 'Student does not belong to this session'; end if;
  if session_row.module_started_at is null or session_row.module_started_at <= __CUTOVER__::timestamptz then
    return public.get_week10_student_contract(target_pin,target_student_id);
  end if;
  select draft.payload ->> 'gameId' into prior_game_id from public.module_drafts draft
  where draft.session_id = session_row.id and draft.student_id = student_row.id and draft.week_id = 10
    and draft.module_id = session_row.current_module and draft.run_number = session_row.current_run_number;
  if prior_game_id in ('week-10-fishbone-complete-v1','week-10-pareto-puzzle-v1') then
    return public.get_week10_student_contract(target_pin,target_student_id);
  end if;
  trusted_seed := format('%s:%s:%s:10:%s:%s',session_row.id,student_row.id,student_row.student_number,session_row.current_module,session_row.current_run_number);
  question_ids := public.week10_expected_question_ids_v2(trusted_seed,session_row.current_module);
  if cardinality(question_ids) <> 5 then raise exception 'Week 10 v2 scenario contract is incomplete'; end if;
  game_id := case when session_row.current_module = 1 then 'week-10-problem-funnel-v2' else 'week-10-quality-operation-v2' end;
  if not session_row.is_module_started and session_row.module_stage >= 3 then
    if session_row.current_module = 1 then
      select jsonb_object_agg(stages.stage_key, stages.stage_key || '-A') into answer_key
      from unnest(question_ids) as selected(question_id)
      cross join lateral unnest(array[selected.question_id || '-S1', selected.question_id || '-S2', selected.question_id || '-S3', selected.question_id || '-S4']) as stages(stage_key);
    else
      with ranked as (
        select selected.question_id as qid, counts.category_index, counts.count_value,
          row_number() over(partition by selected.question_id order by counts.count_value desc, counts.category_index) as rank_no,
          sum(counts.count_value) over(partition by selected.question_id order by counts.count_value desc, counts.category_index) as cumulative_count,
          sum(counts.count_value) over(partition by selected.question_id) as total_count
        from unnest(question_ids) as selected(question_id)
        cross join lateral unnest(public.week10_quality_counts(selected.question_id)) with ordinality as counts(count_value,category_index)
      ), optimal as (
        select qid, min(rank_no) as k from ranked
        where cumulative_count * 100 >= public.week10_quality_target(qid) * total_count group by qid
      ), samples as (
        select ranked.qid, array_agg(ranked.qid || '-C' || ranked.category_index::text order by ranked.rank_no) as category_ids
        from ranked join optimal using(qid) where ranked.rank_no <= optimal.k group by ranked.qid
      ) select jsonb_object_agg(qid, to_jsonb(category_ids)) into optimal_ids from samples;
    end if;
  end if;
  return jsonb_build_object('version','v2','gameId',game_id,'moduleId',session_row.current_module,'runNumber',session_row.current_run_number,
    'questionIds',to_jsonb(question_ids),'answerKey',answer_key,'optimalCategoryIds',optimal_ids);
end;
$$;
  $ddl$, '__CUTOVER__', quote_literal(cutover_at));
end;
$contract$;

-- Retain the established service-role boundary on scoring and binding helpers.
revoke all on function public.week10_v2_pool(text,int) from public,anon,authenticated;
revoke all on function public.week10_expected_question_ids_v2(text,int) from public,anon,authenticated;
revoke all on function public.week10_quality_counts(text) from public,anon,authenticated;
revoke all on function public.week10_quality_target(text) from public,anon,authenticated;
revoke all on function public.week10_quality_score_v2(text,jsonb) from public,anon,authenticated;
revoke all on function public.week10_module_score_v2(jsonb) from public,anon,authenticated;
revoke all on function public.week10_module_score_v1(jsonb) from public,anon,authenticated;
revoke all on function public.week10_module_score(jsonb) from public,anon,authenticated;
revoke all on function public.week10_bind_student_payload(uuid,uuid,text,int,bigint,jsonb) from public,anon,authenticated;
revoke all on function public.get_week10_student_contract_v2(text,uuid) from public,authenticated;
grant execute on function public.week10_v2_pool(text,int) to service_role;
grant execute on function public.week10_expected_question_ids_v2(text,int) to service_role;
grant execute on function public.week10_quality_counts(text) to service_role;
grant execute on function public.week10_quality_target(text) to service_role;
grant execute on function public.week10_quality_score_v2(text,jsonb) to service_role;
grant execute on function public.week10_module_score_v2(jsonb) to service_role;
grant execute on function public.week10_module_score_v1(jsonb) to service_role;
grant execute on function public.week10_module_score(jsonb) to service_role;
grant execute on function public.week10_bind_student_payload(uuid,uuid,text,int,bigint,jsonb) to service_role;
grant execute on function public.get_week10_student_contract_v2(text,uuid) to anon;
grant execute on function public.get_week10_student_contract_v2(text,uuid) to authenticated;

-- Deployment-time invariant checks, including no client claimed-score fallback.
do $check$
declare seed text := '00000000-0000-0000-0000-000000000001:00000000-0000-0000-0000-000000000002:123:10:1:1'; ids text[];
begin
  ids := public.week10_expected_question_ids_v2(seed,1);
  if cardinality(ids) <> 5 or (select count(distinct public.week10_v2_pool(value,1)) from unnest(ids) item(value)) <> 5 then raise exception 'Problem Funnel pool contract failed'; end if;
  ids := public.week10_expected_question_ids_v2(seed,2);
  if cardinality(ids) <> 5 or (select count(distinct public.week10_v2_pool(value,2)) from unnest(ids) item(value)) <> 5 then raise exception 'Quality Operation pool contract failed'; end if;
  if public.week10_quality_score_v2('QO-MFG-01','["QO-MFG-01-C2","QO-MFG-01-C3"]'::jsonb) <> 100
    or public.week10_quality_score_v2('QO-LOG-03','["QO-LOG-03-C1","QO-LOG-03-C2","QO-LOG-03-C3","QO-LOG-03-C4"]'::jsonb) <> 100
    or public.week10_quality_score_v2('QO-MFG-01','["QO-MFG-01-C2","QO-MFG-01-C2"]'::jsonb) <> 0
    or public.week10_quality_score_v2('QO-MFG-01','["QO-MFG-01-C2","QO-MFG-01-C1","QO-MFG-01-C9"]'::jsonb) <> 0 then raise exception 'Quality Operation scoring checks failed'; end if;
  if public.week10_module_score_v2(jsonb_build_object('gameId','week-10-problem-funnel-v2','seedKey',seed,'selectedQuestionIds',to_jsonb(public.week10_expected_question_ids_v2(seed,1)),'answers','[]'::jsonb)) <> 0 then raise exception 'Problem Funnel empty-answer score failed'; end if;
  if public.validated_module_score(10,3,'{}'::jsonb,99) <> 0 then raise exception 'Invalid Week 10 module claimed-score fallback'; end if;
end;
$check$;
