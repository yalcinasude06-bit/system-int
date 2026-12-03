-- Week 10 additive contracts. The existing tables and RLS policies are unchanged.
-- Shared RPC edits below are narrowly gated to selected_week = 10.

-- The Week 11 migration must already be present. Abort before creating any
-- Week 10 objects if the RPC base differs from the expected deployed version.
do $$
begin
  if to_regprocedure('public.week11_investment_scale_score_v1(jsonb)') is null
    or to_regprocedure('public.week11_quality_gate_score_v1(jsonb)') is null
    or pg_get_functiondef('public.validated_module_score(int,int,jsonb,int)'::regprocedure)
      not like '%week11_quality_gate_score_v1%'
    or pg_get_functiondef('public.start_session_module(uuid,int)'::regprocedure)
      not like '%selected_week = 11 and target_module_id > 2%' then
    raise exception 'Expected Week 11 RPC base is missing';
  end if;
end;
$$;

create or replace function public.week10_scenario_category(question_id text, target_module_id int)
returns text language sql immutable set search_path = public as $$
  select case
    when target_module_id = 1 and question_id like 'FB-MFG-%' then 'manufacturing'
    when target_module_id = 1 and question_id like 'FB-QC-%' then 'quality'
    when target_module_id = 1 and question_id like 'FB-LOG-%' then 'logistics'
    when target_module_id = 1 and question_id like 'FB-HS-%' then 'health'
    when target_module_id = 1 and question_id like 'FB-MGT-%' then 'management'
    when target_module_id = 2 and question_id like 'PAR-PROD-%' then 'production'
    when target_module_id = 2 and question_id like 'PAR-CUST-%' then 'customer'
    when target_module_id = 2 and question_id like 'PAR-MACH-%' then 'machine'
    when target_module_id = 2 and question_id like 'PAR-LOG-%' then 'logistics'
    when target_module_id = 2 and question_id like 'PAR-SVC-%' then 'service'
    else null
  end;
$$;

create or replace function public.week10_expected_question_ids(target_seed text, target_module_id int)
returns text[] language sql immutable set search_path = public as $$
  with question_ids(question_id) as (
    values
      ('FB-MFG-01'),('FB-MFG-02'),('FB-MFG-03'),('FB-MFG-04'),('FB-MFG-05'),
      ('FB-QC-01'),('FB-QC-02'),('FB-QC-03'),('FB-QC-04'),('FB-QC-05'),
      ('FB-LOG-01'),('FB-LOG-02'),('FB-LOG-03'),('FB-LOG-04'),('FB-LOG-05'),
      ('FB-HS-01'),('FB-HS-02'),('FB-HS-03'),('FB-HS-04'),('FB-HS-05'),
      ('FB-MGT-01'),('FB-MGT-02'),('FB-MGT-03'),('FB-MGT-04'),('FB-MGT-05'),
      ('PAR-PROD-01'),('PAR-PROD-02'),('PAR-PROD-03'),('PAR-PROD-04'),('PAR-PROD-05'),
      ('PAR-CUST-01'),('PAR-CUST-02'),('PAR-CUST-03'),('PAR-CUST-04'),('PAR-CUST-05'),
      ('PAR-MACH-01'),('PAR-MACH-02'),('PAR-MACH-03'),('PAR-MACH-04'),('PAR-MACH-05'),
      ('PAR-LOG-01'),('PAR-LOG-02'),('PAR-LOG-03'),('PAR-LOG-04'),('PAR-LOG-05'),
      ('PAR-SVC-01'),('PAR-SVC-02'),('PAR-SVC-03'),('PAR-SVC-04'),('PAR-SVC-05')
  ), categorized as (
    select question_id, public.week10_scenario_category(question_id, target_module_id) as pool_id
    from question_ids
  ), chosen as (
    select distinct on (pool_id) pool_id, question_id
    from categorized
    where pool_id is not null
    order by pool_id, md5(coalesce(target_seed, '') || ':' || pool_id || ':' || question_id), question_id
  )
  select coalesce(array_agg(question_id order by pool_id), '{}'::text[]) from chosen;
$$;

create or replace function public.week10_fishbone_correct_group(question_id text, cause_id text)
returns text language sql immutable set search_path = public as $$
  select case
    when public.week10_scenario_category(question_id, 1) is null then null
    when cause_id = question_id || '-C1' or cause_id = question_id || '-C5' then 'machine'
    when cause_id = question_id || '-C2' then 'human'
    when cause_id = question_id || '-C3' then 'method'
    when cause_id = question_id || '-C4' then 'material'
    else null
  end;
$$;

create or replace function public.week10_pareto_counts(question_id text)
returns int[] language sql immutable set search_path = public as $$
  select case question_id
    when 'PAR-PROD-01' then array[42,26,12,12,8]
    when 'PAR-PROD-02' then array[96,54,30,12,8]
    when 'PAR-PROD-03' then array[38,24,18,13,7]
    when 'PAR-PROD-04' then array[51,23,14,8,4]
    when 'PAR-PROD-05' then array[63,32,25,15,9]
    when 'PAR-CUST-01' then array[47,21,16,10,6]
    when 'PAR-CUST-02' then array[72,48,29,19,12]
    when 'PAR-CUST-03' then array[35,25,15,15,10]
    when 'PAR-CUST-04' then array[84,36,22,11,7]
    when 'PAR-CUST-05' then array[58,27,17,9,9]
    when 'PAR-MACH-01' then array[44,28,14,9,5]
    when 'PAR-MACH-02' then array[90,50,30,18,12]
    when 'PAR-MACH-03' then array[31,24,19,14,12]
    when 'PAR-MACH-04' then array[67,33,20,10,10]
    when 'PAR-MACH-05' then array[52,26,13,7,2]
    when 'PAR-LOG-01' then array[46,24,14,10,6]
    when 'PAR-LOG-02' then array[88,44,28,20,12]
    when 'PAR-LOG-03' then array[39,29,19,8,5]
    when 'PAR-LOG-04' then array[76,38,22,14,10]
    when 'PAR-LOG-05' then array[55,25,15,10,5]
    when 'PAR-SVC-01' then array[49,26,15,7,3]
    when 'PAR-SVC-02' then array[102,56,34,18,10]
    when 'PAR-SVC-03' then array[36,26,18,12,8]
    when 'PAR-SVC-04' then array[61,29,18,12,10]
    when 'PAR-SVC-05' then array[79,41,20,12,8]
    else null
  end;
$$;

create or replace function public.week10_pareto_item_count(question_id text, item_id text)
returns int language sql immutable set search_path = public as $$
  select counts[(substring(item_id from '-I([1-5])$'))::int]
  from (select public.week10_pareto_counts(question_id) as counts) source
  where item_id ~ ('^' || question_id || '-I[1-5]$')
    and counts is not null;
$$;

create or replace function public.week10_bind_student_payload(
  target_session_id uuid, target_student_id uuid, target_student_number text,
  target_module_id int, target_run_number bigint, source_payload jsonb
)
returns jsonb language plpgsql immutable set search_path = public as $$
declare
  expected_game text;
  trusted_seed text;
  question_ids text[];
begin
  if target_module_id not in (1,2) then return null; end if;
  expected_game := case when target_module_id = 1 then 'week-10-fishbone-complete-v1' else 'week-10-pareto-puzzle-v1' end;
  if coalesce(source_payload, '{}'::jsonb) ->> 'gameId' is distinct from expected_game then return null; end if;
  trusted_seed := format('%s:%s:%s:10:%s:%s', target_session_id, target_student_id, target_student_number, target_module_id, target_run_number);
  question_ids := public.week10_expected_question_ids(trusted_seed, target_module_id);
  if coalesce(array_length(question_ids, 1), 0) <> 5 then return null; end if;
  return coalesce(source_payload, '{}'::jsonb)
    || jsonb_build_object('seedKey', trusted_seed, 'selectedQuestionIds', to_jsonb(question_ids));
end;
$$;

create or replace function public.week10_module_score(payload jsonb)
returns int language plpgsql immutable set search_path = public as $$
declare
  game_id text := payload ->> 'gameId';
  module_number int;
  seed_parts text[];
  expected_ids text[];
  selected jsonb := payload -> 'selectedQuestionIds';
  answers jsonb := payload -> 'answers';
  answer jsonb;
  question_id text;
  placements jsonb;
  placement record;
  group_id text;
  cause_id text;
  current_order jsonb;
  item_id text;
  item_index int;
  selected_count int;
  answer_count int;
  seen_questions text[] := '{}';
  order_ids text[];
  all_item_ids text[];
  counts int[];
  total_count int;
  pair_total int;
  pair_correct int;
  left_index int;
  right_index int;
  left_rank int;
  right_rank int;
  cumulative_count int;
  required_k int;
  priority_count int;
  scenario_points numeric;
  total_points numeric := 0;
  correct_count int;
  i int;
  j int;
begin
  if game_id = 'week-10-fishbone-complete-v1' then module_number := 1;
  elsif game_id = 'week-10-pareto-puzzle-v1' then module_number := 2;
  else return 0; end if;
  if jsonb_typeof(payload -> 'seedKey') is distinct from 'string'
    or jsonb_typeof(selected) is distinct from 'array' or jsonb_array_length(selected) <> 5
    or jsonb_typeof(answers) is distinct from 'array' or jsonb_array_length(answers) > 5 then return 0; end if;
  seed_parts := string_to_array(payload ->> 'seedKey', ':');
  if coalesce(array_length(seed_parts, 1), 0) <> 6
    or seed_parts[4] <> '10' or seed_parts[5] <> module_number::text
    or seed_parts[1] !~ '^[0-9a-fA-F-]{36}$' or seed_parts[2] !~ '^[0-9a-fA-F-]{36}$'
    or seed_parts[6] !~ '^[0-9]+$' then return 0; end if;
  expected_ids := public.week10_expected_question_ids(payload ->> 'seedKey', module_number);
  if selected <> to_jsonb(expected_ids) then return 0; end if;
  if (select count(distinct value) from jsonb_array_elements_text(selected) as item(value)) <> 5 then return 0; end if;

  for answer in select value from jsonb_array_elements(answers) loop
    if jsonb_typeof(answer) is distinct from 'object' then return 0; end if;
    question_id := answer ->> 'questionId';
    if question_id is null or not (question_id = any(expected_ids)) or question_id = any(seen_questions) then return 0; end if;
    seen_questions := array_append(seen_questions, question_id);

    if module_number = 1 then
      placements := answer -> 'placements';
      if jsonb_typeof(placements) is distinct from 'object' or (select count(*) from jsonb_object_keys(placements)) > 5 then return 0; end if;
      correct_count := 0;
      for placement in select key, value from jsonb_each_text(placements) loop
        cause_id := placement.key;
        group_id := placement.value;
        if public.week10_fishbone_correct_group(question_id, cause_id) is null
          or group_id not in ('machine','human','method','material') then return 0; end if;
        if group_id = public.week10_fishbone_correct_group(question_id, cause_id) then correct_count := correct_count + 1; end if;
      end loop;
      total_points := total_points + correct_count * 20;
    else
      current_order := answer -> 'order';
      if jsonb_typeof(current_order) is distinct from 'array' or jsonb_array_length(current_order) > 5 then return 0; end if;
      select coalesce(array_agg(value order by ordinal), '{}'::text[]) into order_ids
      from jsonb_array_elements_text(current_order) with ordinality as item(value, ordinal);
      all_item_ids := array(select question_id || '-I' || items.item_index::text from generate_series(1,5) as items(item_index));
      if (select count(distinct value) from jsonb_array_elements_text(current_order) as item(value)) <> coalesce(array_length(order_ids,1),0)
        or exists(select 1 from unnest(order_ids) item(value) where not value = any(all_item_ids)) then return 0; end if;
      counts := array(select public.week10_pareto_item_count(question_id, all_item_ids[items.item_index]) from generate_series(1,5) as items(item_index));
      if coalesce(array_length(counts,1),0) <> 5 or exists(select 1 from unnest(counts) as value(item_count) where item_count is null)
        or (select count(distinct value) from unnest(counts) item(value)) = 1 then return 0; end if;
      total_count := (select sum(value) from unnest(counts) item(value));
      pair_total := 0; pair_correct := 0;
      for left_index in 1..5 loop
        for right_index in left_index+1..5 loop
          if counts[left_index] <> counts[right_index] then
            pair_total := pair_total + 1;
            left_rank := array_position(order_ids, all_item_ids[left_index]);
            right_rank := array_position(order_ids, all_item_ids[right_index]);
            if left_rank is not null and right_rank is not null
              and ((counts[left_index] > counts[right_index] and left_rank < right_rank)
                or (counts[right_index] > counts[left_index] and right_rank < left_rank)) then
              pair_correct := pair_correct + 1;
            end if;
          end if;
        end loop;
      end loop;
      scenario_points := case when pair_total > 0 then 60::numeric * pair_correct / pair_total else 0 end;
      priority_count := coalesce((answer ->> 'priorityCount')::int, 0);
      if coalesce(array_length(order_ids,1),0) = 5 and pair_total > 0 and pair_correct = pair_total then
        select array_agg(item_count order by item_count desc) into counts from unnest(counts) as item(item_count);
        cumulative_count := 0; required_k := 0;
        for i in 1..5 loop
          cumulative_count := cumulative_count + counts[i];
          required_k := i;
          if 100::bigint * cumulative_count >= 80::bigint * total_count then exit; end if;
        end loop;
        if priority_count = required_k then scenario_points := scenario_points + 40; end if;
      end if;
      total_points := total_points + scenario_points;
    end if;
  end loop;
  return greatest(0, least(100, round(total_points / 5)::int));
exception when others then
  return 0;
end;
$$;

create or replace function public.get_week10_student_contract(target_pin text, target_student_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  current_session public.sessions%rowtype;
  current_student public.students%rowtype;
  trusted_seed text;
  question_ids text[];
  answer_key jsonb;
begin
  select * into current_session from public.sessions
  where pin_code = btrim(coalesce(target_pin, '')) and is_active;
  if current_session.id is null then raise exception 'Session was not found'; end if;
  if current_session.selected_week <> 10 or current_session.current_module not in (1,2)
    or current_session.current_run_number < 1
    or (not current_session.is_module_started and current_session.module_stage < 3) then
    raise exception 'Week 10 module contract is not available';
  end if;
  select * into current_student from public.students
  where id = target_student_id and session_id = current_session.id;
  if current_student.id is null then raise exception 'Student does not belong to this session'; end if;
  trusted_seed := format('%s:%s:%s:10:%s:%s', current_session.id, current_student.id, current_student.student_number,
    current_session.current_module, current_session.current_run_number);
  question_ids := public.week10_expected_question_ids(trusted_seed, current_session.current_module);
  if coalesce(array_length(question_ids,1),0) <> 5 then raise exception 'Week 10 scenario contract is incomplete'; end if;
  if not current_session.is_module_started and current_session.module_stage >= 3 and current_session.current_module = 1 then
    select jsonb_object_agg(question_id || ':' || question_id || '-C' || cause_number::text,
      public.week10_fishbone_correct_group(question_id, question_id || '-C' || cause_number::text))
    into answer_key
    from unnest(question_ids) selected(question_id) cross join generate_series(1,5) cause_number;
  end if;
  return jsonb_build_object(
    'version','v1','moduleId',current_session.current_module,'runNumber',current_session.current_run_number,
    'questionIds',to_jsonb(question_ids),'correctGroups',answer_key
  );
end;
$$;

revoke all on function public.week10_scenario_category(text,int) from public, anon, authenticated;
revoke all on function public.week10_expected_question_ids(text,int) from public, anon, authenticated;
revoke all on function public.week10_fishbone_correct_group(text,text) from public, anon, authenticated;
revoke all on function public.week10_pareto_counts(text) from public, anon, authenticated;
revoke all on function public.week10_pareto_item_count(text,text) from public, anon, authenticated;
revoke all on function public.week10_bind_student_payload(uuid,uuid,text,int,bigint,jsonb) from public, anon, authenticated;
revoke all on function public.week10_module_score(jsonb) from public, anon, authenticated;
revoke all on function public.get_week10_student_contract(text,uuid) from public, anon, authenticated;
grant execute on function public.week10_scenario_category(text,int) to service_role;
grant execute on function public.week10_expected_question_ids(text,int) to service_role;
grant execute on function public.week10_fishbone_correct_group(text,text) to service_role;
grant execute on function public.week10_pareto_counts(text) to service_role;
grant execute on function public.week10_pareto_item_count(text,text) to service_role;
grant execute on function public.week10_bind_student_payload(uuid,uuid,text,int,bigint,jsonb) to service_role;
grant execute on function public.week10_module_score(jsonb) to service_role;
grant execute on function public.get_week10_student_contract(text,uuid) to anon, authenticated;

-- Add isolated Week 10 scorer branches while preserving all current week branches.
do $$
declare current_definition text; updated_definition text; fallback_pattern text;
  replacement text; match_count int;
begin
  current_definition := pg_get_functiondef('public.validated_module_score(int,int,jsonb,int)'::regprocedure);
  if current_definition like '%week10_module_score%' then raise exception 'Week 10 scorer branch already exists'; end if;
  fallback_pattern := 'else\s+greatest\(0,\s*least\(coalesce\(claimed_score,\s*0\),\s*public\.module_score_cap\(target_week_id,\s*target_module_id\)\)\)\s+end;';
  select count(*) into match_count from regexp_matches(current_definition, fallback_pattern, 'gi');
  if match_count <> 1 then raise exception 'Expected one validated score fallback; found %', match_count; end if;
  replacement := 'when target_week_id = 10 and target_module_id in (1,2) then public.week10_module_score(coalesce(new_payload, ''{}''::jsonb)) ' ||
    'when target_week_id = 10 then 0 else greatest(0, least(coalesce(claimed_score, 0), public.module_score_cap(target_week_id, target_module_id))) end;';
  updated_definition := regexp_replace(current_definition, fallback_pattern, replacement, 'i');
  if updated_definition = current_definition or updated_definition not like '%when target_week_id = 10 then 0%' then raise exception 'Could not isolate Week 10 score routing'; end if;
  execute updated_definition;
end;
$$;

-- Add Week 10-only trusted contract binding to the current save and submit RPCs.
do $$
declare current_definition text; updated_definition text; insertion_pattern text; insertion text; match_count int;
begin
  current_definition := pg_get_functiondef('public.save_module_draft(uuid,uuid,int,int,bigint,int,jsonb,int,int,bigint)'::regprocedure);
  insertion_pattern := 'insert\s+into\s+public\.module_drafts\s*\(';
  select count(*) into match_count from regexp_matches(current_definition, insertion_pattern, 'gi');
  if match_count <> 1 then raise exception 'Expected one draft insert; found %', match_count; end if;
  insertion := 'if target_week_id = 10 and target_module_id in (1,2) then ' ||
    'new_payload := public.week10_bind_student_payload(target_session_id,target_student_id,target_student.student_number,target_module_id,expected_run_number,new_payload); ' ||
    'if new_payload is null then return jsonb_build_object(''saved'',false,''reason'',''invalid-week10-contract''); end if; ' ||
    'new_score := public.validated_module_score(target_week_id,target_module_id,new_payload,new_score); end if; insert into public.module_drafts (';
  updated_definition := regexp_replace(current_definition, insertion_pattern, insertion, 'i');
  if updated_definition = current_definition or updated_definition not like '%week10_bind_student_payload%' then raise exception 'Could not safely bind Week 10 draft contract'; end if;
  execute updated_definition;

  current_definition := pg_get_functiondef('public.submit_module_once(uuid,uuid,int,int,bigint,int,jsonb,int)'::regprocedure);
  insertion_pattern := 'insert\s+into\s+public\.submissions\s*\(';
  select count(*) into match_count from regexp_matches(current_definition, insertion_pattern, 'gi');
  if match_count <> 1 then raise exception 'Expected one submission insert; found %', match_count; end if;
  insertion := 'if target_week_id = 10 and target_module_id in (1,2) then ' ||
    'new_payload := public.week10_bind_student_payload(target_session_id,target_student_id,target_student.student_number,target_module_id,expected_run_number,new_payload); ' ||
    'if new_payload is null then raise exception ''Invalid Week 10 contract''; end if; ' ||
    'bounded_score := public.validated_module_score(target_week_id,target_module_id,new_payload,new_score); end if; insert into public.submissions (';
  updated_definition := regexp_replace(current_definition, insertion_pattern, insertion, 'i');
  if updated_definition = current_definition or updated_definition not like '%week10_bind_student_payload%' then raise exception 'Could not safely bind Week 10 submission contract'; end if;
  execute updated_definition;
end;
$$;

-- Extend only the new week in the latest start RPC. Keep all pre-existing clauses intact.
do $$
declare current_definition text; updated_definition text; module_pattern text; week_pattern text; match_count int;
begin
  current_definition := pg_get_functiondef('public.start_session_module(uuid,int)'::regprocedure);
  if current_definition like '%selected_week = 10%' then raise exception 'Week 10 start clause already exists'; end if;
  module_pattern := 'or\s*\(target_session\.selected_week\s*=\s*9\s+and\s+target_module_id\s*>\s*2\)';
  select count(*) into match_count from regexp_matches(current_definition, module_pattern, 'gi');
  if match_count <> 1 then raise exception 'Expected one Week 9 module limit; found %', match_count; end if;
  updated_definition := regexp_replace(current_definition, module_pattern,
    'or (target_session.selected_week = 9 and target_module_id > 2) or (target_session.selected_week = 10 and target_module_id > 2)', 'i');
  week_pattern := 'target_session\.selected_week\s+not\s+in\s*\(\s*1\s*,\s*3\s*,\s*4\s*,\s*5\s*,\s*6\s*,\s*7\s*,\s*8\s*,\s*9\s*,\s*11\s*\)';
  select count(*) into match_count from regexp_matches(updated_definition, week_pattern, 'gi');
  if match_count <> 1 then raise exception 'Expected one Week 11 allowed-week list; found %', match_count; end if;
  updated_definition := regexp_replace(updated_definition, week_pattern,
    'target_session.selected_week not in (1,3,4,5,6,7,8,9,10,11)', 'i');
  if updated_definition = current_definition or updated_definition not like '%selected_week = 10 and target_module_id > 2%'
    or updated_definition not like '%not in (1,3,4,5,6,7,8,9,10,11)%'
    or updated_definition not like '%selected_week = 11 and target_module_id > 2%' then
    raise exception 'Could not isolate Week 10 module start';
  end if;
  execute updated_definition;
end;
$$;

do $$
begin
  if cardinality(public.week10_expected_question_ids('test-seed',1)) <> 5
    or cardinality(public.week10_expected_question_ids('test-seed',2)) <> 5 then raise exception 'Week 10 pool selection invariant failed'; end if;
  if public.week10_pareto_counts('PAR-PROD-01') <> array[42,26,12,12,8]
    or public.week10_pareto_item_count('PAR-PROD-01','PAR-PROD-01-I1') <> 42 then raise exception 'Week 10 Pareto dataset invariant failed'; end if;
  if public.week10_fishbone_correct_group('FB-MFG-01','FB-MFG-01-C1') <> 'machine'
    or public.week10_fishbone_correct_group('FB-MFG-01','FB-MFG-01-C3') <> 'method' then raise exception 'Week 10 fishbone key invariant failed'; end if;
  if public.validated_module_score(10,3,'{}'::jsonb,99) <> 0 then raise exception 'Invalid Week 10 module must not use claimed score fallback'; end if;
end;
$$;

