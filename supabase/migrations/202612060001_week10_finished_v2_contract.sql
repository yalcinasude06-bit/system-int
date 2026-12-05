-- Keep completed Week 10 v2 runs on their v2 contract after the shared finish
-- RPC clears sessions.module_started_at. Historical v1 contracts remain intact.
do $migration$
declare
  current_definition text := pg_get_functiondef('public.get_week10_student_contract_v2(text,uuid)'::regprocedure);
  normalized_definition text;
  cutover_text text;
  cutover_count int;
begin
  select count(*) into cutover_count
  from regexp_matches(current_definition,
    'session_row\.module_started_at <= ''([^'']+)''::timestamptz', 'g');
  cutover_text := (regexp_match(current_definition,
    'session_row\.module_started_at <= ''([^'']+)''::timestamptz'))[1];
  normalized_definition := regexp_replace(lower(current_definition), '\s+', '', 'g');

  if cutover_count <> 1
    or cutover_text is null
    or position('returnpublic.get_week10_student_contract(target_pin,target_student_id)' in normalized_definition) = 0
    or position('week10_expected_question_ids_v2' in normalized_definition) = 0
    or position('securitydefiner' in normalized_definition) = 0
    or position('search_path' in normalized_definition) = 0 then
    raise exception 'Unexpected Week 10 v2 contract definition; refusing compatibility update';
  end if;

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

  -- An old v1 round already running at the original deployment cutover stays v1.
  if session_row.module_started_at is not null
    and session_row.module_started_at <= __CUTOVER__::timestamptz then
    return public.get_week10_student_contract(target_pin,target_student_id);
  end if;

  -- The shared finish RPC clears module_started_at. After that point, the
  -- persisted gameId is the authoritative version marker for this exact run.
  select coalesce(
    (select draft.payload ->> 'gameId' from public.module_drafts draft
      where draft.session_id = session_row.id and draft.student_id = student_row.id and draft.week_id = 10
        and draft.module_id = session_row.current_module and draft.run_number = session_row.current_run_number
      order by draft.revision desc limit 1),
    (select answer.payload ->> 'gameId' from public.submissions answer
      where answer.session_id = session_row.id and answer.student_id = student_row.id and answer.week_id = 10
        and answer.module_id = session_row.current_module and answer.run_number = session_row.current_run_number
      order by answer.submitted_at desc nulls last, answer.updated_at desc limit 1)
  ) into prior_game_id;

  if prior_game_id in ('week-10-fishbone-complete-v1','week-10-pareto-puzzle-v1') then
    return public.get_week10_student_contract(target_pin,target_student_id);
  end if;
  -- A finished run without a persisted game marker cannot safely be guessed as v2.
  if session_row.module_started_at is null
    and prior_game_id not in ('week-10-problem-funnel-v2','week-10-quality-operation-v2') then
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
        from ranked join optimal using(qid) where ranked.rank_no <= optimal.k group by qid
      ) select jsonb_object_agg(qid, to_jsonb(category_ids)) into optimal_ids from samples;
    end if;
  end if;
  return jsonb_build_object('version','v2','gameId',game_id,'moduleId',session_row.current_module,'runNumber',session_row.current_run_number,
    'questionIds',to_jsonb(question_ids),'answerKey',answer_key,'optimalCategoryIds',optimal_ids);
end;
$$;
$ddl$, '__CUTOVER__', quote_literal(cutover_text));
end;
$migration$;
