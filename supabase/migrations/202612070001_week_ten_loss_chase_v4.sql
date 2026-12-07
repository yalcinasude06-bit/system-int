-- Week 10 Mod 2 v4: Kayıp Peşinde.
-- No tables, columns, triggers, or policies are created. The only persisted
-- per-student file-open state is namespaced inside the existing Week 10 draft.

do $guard$
declare score_def text := pg_get_functiondef('public.week10_module_score(jsonb)'::regprocedure);
  bind_def text := pg_get_functiondef('public.week10_bind_student_payload(uuid,uuid,text,int,bigint,jsonb)'::regprocedure);
begin
  if to_regprocedure('public.get_week10_student_contract_v3(text,uuid)') is null
    or position('week10_module_score_v3' in score_def)=0
    or position('week10_module_score_v2' in score_def)=0
    or position('week10_module_score_v1' in score_def)=0
    or position('week-10-domino-effect-v3' in bind_def)=0
    or position('week-10-quality-operation-v2' in bind_def)=0 then
    raise exception 'Unexpected Week 10 contract/scoring base; refusing Kayıp Peşinde migration';
  end if;
  if to_regprocedure('public.get_week10_student_contract_v4(text,uuid)') is not null
    or to_regprocedure('public.week10_open_loss_chase_file_v4(text,uuid,text,text)') is not null then
    raise exception 'Week 10 v4 routines already exist';
  end if;
end;
$guard$;

-- Freeze the cutover in the migration transaction. Runs started before this
-- instant keep the contract already served by the v1/v2/v3 dispatcher.
do $cutover$
declare deployed_at timestamptz := transaction_timestamp();
begin
  execute format($ddl$
    create function public.week10_v4_cutover_at()
    returns timestamptz language sql immutable set search_path=public
    as $fn$ select %L::timestamptz $fn$;
  $ddl$, deployed_at);
end;
$cutover$;

create or replace function public.week10_expected_question_ids_v4(target_seed text)
returns text[] language sql immutable set search_path=public as $$
  select public.week10_expected_question_ids_v3(target_seed,2);
$$;

-- Canonical 4-folder × 5-category records. Totals and unit losses stay in
-- private database code; the student RPC returns only the single authorized
-- folder that was opened. Values are deterministic and vary by scenario.
create or replace function public.week10_loss_chase_records_v4(target_question_id text)
returns table(category_id text,folder_id text,incident_count int,unit_loss int,goal_metric text)
language plpgsql immutable set search_path=public as $$
declare v_case int; v_pool_offset int; v_n int;
begin
  if target_question_id !~ '^DE-(MFG|LOG|SVC|SYS|ADM)-0[1-5]$' then return; end if;
  v_pool_offset := case substring(target_question_id from 4 for 3)
    when 'MFG' then 0 when 'LOG' then 5 when 'SVC' then 10 when 'SYS' then 15 when 'ADM' then 20 else null end;
  v_case := right(target_question_id,2)::int;
  v_n := v_pool_offset + v_case;

  return query
  with scenario as (select v_n as n,v_case as case_no,target_question_id as qid),
  categories as (
    select series.idx,
      case
        when series.idx = mod(s.n-1,5)+1 then 280+7*s.n
        when series.idx = mod(s.n,5)+1 then 250+5*s.n
        when series.idx = mod(s.n+1,5)+1 then 120+3*s.n
        when series.idx = mod(s.n+2,5)+1 then 90+2*s.n
        else 25+s.n
      end::int as total_incidents,
      case
        when series.idx = mod(s.n+1,5)+1 then 50+s.n
        when series.idx = mod(s.n+2,5)+1 then 40+s.n
        else 1+mod(series.idx+s.n,3)
      end::int as per_event_loss,
      case when mod(s.case_no,2)=1 then 'loss' else 'count' end::text as objective
    from scenario s cross join generate_series(1,5) as series(idx)
  ),
  folders(folder_id,folder_no) as (values ('A',1),('B',2),('C',3),('D',4)),
  weighted as (
    select c.idx,c.total_incidents,c.per_event_loss,c.objective,f.folder_id,
      case
        when f.folder_no = mod(c.idx+s.n-2,4)+1 then 50
        when f.folder_no = mod(c.idx+s.n-1,4)+1 then 18
        else 16
      end::int as weight
    from categories c cross join folders f cross join scenario s
  ),
  bases as (
    select w.*,
      floor(w.total_incidents*w.weight/100.0)::int as base_count,
      mod(w.total_incidents*w.weight,100)::int as fraction_rank,
      sum(floor(w.total_incidents*w.weight/100.0)::int) over(partition by w.idx) as allocated_base,
      row_number() over(partition by w.idx order by mod(w.total_incidents*w.weight,100) desc,w.folder_id) as remainder_rank
    from weighted w
  )
  select s.qid||'-C'||b.idx::text,b.folder_id,
    (b.base_count + case when b.remainder_rank <= b.total_incidents-b.allocated_base then 1 else 0 end)::int,
    b.per_event_loss,b.objective
  from bases b cross join scenario s
  order by b.idx,b.folder_id;
end;
$$;

create or replace function public.week10_loss_chase_file_v4(target_question_id text,target_folder_id text)
returns jsonb language sql stable security definer set search_path=public as $$
  select jsonb_build_object(
    'questionId',target_question_id,
    'folderId',target_folder_id,
    'rows',coalesce(jsonb_agg(jsonb_build_object(
      'categoryId',records.category_id,
      'count',records.incident_count,
      'unitLoss',records.unit_loss,
      'lossTotal',records.incident_count*records.unit_loss
    ) order by records.category_id),'[]'::jsonb)
  )
  from public.week10_loss_chase_records_v4(target_question_id) as records
  where records.folder_id=target_folder_id;
$$;

create or replace function public.week10_loss_chase_question_score_v4(target_question_id text,opened_folder_ids jsonb,selected_category_ids jsonb)
returns int language plpgsql immutable set search_path=public as $$
declare opened text[]; picked text[]; goal text; best bigint; chosen bigint;
begin
  if jsonb_typeof(opened_folder_ids) is distinct from 'array' or jsonb_array_length(opened_folder_ids)<>3
    or exists(select 1 from jsonb_array_elements(opened_folder_ids) as e(value) where jsonb_typeof(e.value)<>'string') then return 0; end if;
  select array_agg(e.value order by e.value) into opened from jsonb_array_elements_text(opened_folder_ids) as e(value);
  if cardinality(opened)<>3 or (select count(distinct x) from unnest(opened) as x)<>3
    or exists(select 1 from unnest(opened) as f(value) where f.value not in ('A','B','C','D')) then return 0; end if;
  if jsonb_typeof(selected_category_ids) is distinct from 'array' or jsonb_array_length(selected_category_ids)<>2
    or exists(select 1 from jsonb_array_elements(selected_category_ids) as e(value) where jsonb_typeof(e.value)<>'string') then return 0; end if;
  select array_agg(e.value order by e.value) into picked from jsonb_array_elements_text(selected_category_ids) as e(value);
  if cardinality(picked)<>2 or (select count(distinct x) from unnest(picked) as x)<>2
    or exists(select 1 from unnest(picked) as c(value) where c.value !~ ('^'||target_question_id||'-C[1-5]$')) then return 0; end if;

  select min(records.goal_metric) into goal from public.week10_loss_chase_records_v4(target_question_id) as records;
  if goal not in ('count','loss') then return 0; end if;
  with totals as (
    select records.category_id,
      sum(case when goal='count' then records.incident_count::bigint else records.incident_count::bigint*records.unit_loss::bigint end) as metric_total
    from public.week10_loss_chase_records_v4(target_question_id) as records group by records.category_id
  ), ranked as (select totals.metric_total,row_number() over(order by totals.metric_total desc,totals.category_id) as position from totals)
  select sum(ranked.metric_total) into best from ranked where ranked.position<=2;
  with totals as (
    select records.category_id,
      sum(case when goal='count' then records.incident_count::bigint else records.incident_count::bigint*records.unit_loss::bigint end) as metric_total
    from public.week10_loss_chase_records_v4(target_question_id) as records group by records.category_id
  ) select sum(totals.metric_total) into chosen from totals where totals.category_id=any(picked);
  if best is null or best<=0 or chosen is null then return 0; end if;
  return greatest(0,least(100,round(100::numeric*chosen/best)::int));
end;
$$;

create or replace function public.week10_module_score_v4(payload jsonb)
returns int language plpgsql immutable set search_path=public as $$
declare seed_parts text[]; expected text[]; selected jsonb:=payload->'selectedQuestionIds'; answers jsonb:=payload->'answers'; answer jsonb;
  qid text; points int; total_points int:=0; seen text[]:='{}'; opened jsonb;
begin
  if payload->>'gameId'<>'week-10-loss-chase-v4'
    or jsonb_typeof(payload->'seedKey') is distinct from 'string'
    or jsonb_typeof(selected) is distinct from 'array' or jsonb_array_length(selected)<>5
    or jsonb_typeof(answers) is distinct from 'array' or jsonb_array_length(answers)>5 then return 0; end if;
  seed_parts:=string_to_array(payload->>'seedKey',':');
  if coalesce(array_length(seed_parts,1),0)<>6 or seed_parts[4]<>'10' or seed_parts[5]<>'2'
    or seed_parts[1]!~'^[0-9a-fA-F-]{36}$' or seed_parts[2]!~'^[0-9a-fA-F-]{36}$' or seed_parts[6]!~'^[0-9]+$' then return 0; end if;
  expected:=public.week10_expected_question_ids_v4(payload->>'seedKey');
  if selected<>to_jsonb(expected) then return 0; end if;
  for answer in select e.value from jsonb_array_elements(answers) as e(value) loop
    if jsonb_typeof(answer) is distinct from 'object' then return 0; end if;
    qid:=answer->>'questionId';
    if qid is null or not qid=any(expected) or qid=any(seen) then return 0; end if;
    seen:=array_append(seen,qid);
    opened:=coalesce(payload->'openedFolderIdsByQuestion'->qid,'[]'::jsonb);
    points:=public.week10_loss_chase_question_score_v4(qid,opened,answer->'categoryIds');
    total_points:=total_points+points;
  end loop;
  return round(total_points::numeric/5)::int;
end;
$$;

-- Extend only the Week 10 dispatcher. Historical v1/v2/v3 routing is retained.
create or replace function public.week10_module_score(payload jsonb)
returns int language plpgsql immutable set search_path=public as $$
begin
  if payload->>'gameId' in ('week-10-fishbone-complete-v1','week-10-pareto-puzzle-v1') then return public.week10_module_score_v1(payload); end if;
  if payload->>'gameId' in ('week-10-problem-funnel-v2','week-10-quality-operation-v2') then return public.week10_module_score_v2(payload); end if;
  if payload->>'gameId' in ('week-10-error-hunt-v3','week-10-domino-effect-v3') then return public.week10_module_score_v3(payload); end if;
  if payload->>'gameId'='week-10-loss-chase-v4' then return public.week10_module_score_v4(payload); end if;
  return 0;
end;
$$;

-- Keep the established payload binder for old Week 10 gameIds and add a v4
-- branch that replaces any client-supplied file-open history with the value
-- written by the dedicated file-open RPC in this exact draft/run.
create or replace function public.week10_bind_student_payload(
  target_session_id uuid,target_student_id uuid,target_student_number text,target_module_id int,target_run_number bigint,source_payload jsonb)
returns jsonb language plpgsql volatile set search_path=public as $$
declare game_id text; trusted_seed text; question_ids text[]; bound jsonb; server_opened jsonb; bound_answers jsonb; run_started_at timestamptz;
begin
  if target_module_id not in (1,2) then return null; end if;
  game_id:=coalesce(source_payload,'{}'::jsonb)->>'gameId';
  if (target_module_id=1 and game_id not in ('week-10-fishbone-complete-v1','week-10-problem-funnel-v2','week-10-error-hunt-v3'))
    or (target_module_id=2 and game_id not in ('week-10-pareto-puzzle-v1','week-10-quality-operation-v2','week-10-domino-effect-v3','week-10-loss-chase-v4')) then return null; end if;
  if target_module_id=2 then
    select session.module_started_at into run_started_at from public.sessions as session
    where session.id=target_session_id and session.is_active and session.is_module_started
      and session.selected_week=10 and session.current_module=2 and session.current_run_number=target_run_number;
    if run_started_at is null then return null; end if;
    if run_started_at>public.week10_v4_cutover_at() and game_id<>'week-10-loss-chase-v4' then return null; end if;
    if run_started_at<=public.week10_v4_cutover_at() and game_id='week-10-loss-chase-v4' then return null; end if;
  end if;
  trusted_seed:=format('%s:%s:%s:10:%s:%s',target_session_id,target_student_id,target_student_number,target_module_id,target_run_number);
  question_ids:=case when game_id='week-10-loss-chase-v4' then public.week10_expected_question_ids_v4(trusted_seed)
    when game_id in ('week-10-error-hunt-v3','week-10-domino-effect-v3') then public.week10_expected_question_ids_v3(trusted_seed,target_module_id)
    when game_id in ('week-10-problem-funnel-v2','week-10-quality-operation-v2') then public.week10_expected_question_ids_v2(trusted_seed,target_module_id)
    else public.week10_expected_question_ids(trusted_seed,target_module_id) end;
  if cardinality(question_ids)<>5 then return null; end if;
  bound:=coalesce(source_payload,'{}'::jsonb)||jsonb_build_object('seedKey',trusted_seed,'selectedQuestionIds',to_jsonb(question_ids));
  if game_id='week-10-loss-chase-v4' and target_module_id=2 then
    select coalesce(draft.payload->'openedFolderIdsByQuestion','{}'::jsonb) into server_opened
      from public.module_drafts as draft where draft.session_id=target_session_id and draft.student_id=target_student_id
        and draft.week_id=10 and draft.module_id=2 and draft.run_number=target_run_number;
    server_opened:=coalesce(server_opened,'{}'::jsonb);
    if jsonb_typeof(server_opened) is distinct from 'object' then server_opened:='{}'::jsonb; end if;
    if jsonb_typeof(bound->'answers')='array' then
      select coalesce(jsonb_agg(
        case when jsonb_typeof(e.value)='object' and e.value->>'questionId' is not null
          then e.value||jsonb_build_object('openedFolderIds',coalesce(server_opened->(e.value->>'questionId'),'[]'::jsonb))
          else e.value end order by e.ordinality),'[]'::jsonb)
        into bound_answers from jsonb_array_elements(bound->'answers') with ordinality as e(value,ordinality);
    else bound_answers:='[]'::jsonb; end if;
    bound:=bound||jsonb_build_object('openedFolderIdsByQuestion',server_opened,'answers',bound_answers);
  end if;
  return bound;
end;
$$;

-- v4 contracts expose only selected IDs and public version metadata. No full
-- record matrix, optimal categories, score, or answer key is returned.
create or replace function public.get_week10_student_contract_v4(target_pin text,target_student_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public as $$
declare s public.sessions%rowtype; st public.students%rowtype; seed text; ids text[]; marker text;
begin
  select * into s from public.sessions where pin_code=btrim(coalesce(target_pin,'')) and is_active;
  if s.id is null then raise exception 'Session was not found'; end if;
  if s.selected_week<>10 or s.current_module not in (1,2) or s.current_run_number<1 or (not s.is_module_started and s.module_stage<3) then raise exception 'Week 10 module contract is not available'; end if;
  select * into st from public.students where id=target_student_id and session_id=s.id;
  if st.id is null then raise exception 'Student does not belong to this session'; end if;
  select coalesce(
    (select draft.payload->>'gameId' from public.module_drafts draft where draft.session_id=s.id and draft.student_id=st.id and draft.week_id=10 and draft.module_id=s.current_module and draft.run_number=s.current_run_number order by draft.revision desc limit 1),
    (select answer.payload->>'gameId' from public.submissions answer where answer.session_id=s.id and answer.student_id=st.id and answer.week_id=10 and answer.module_id=s.current_module and answer.run_number=s.current_run_number order by answer.submitted_at desc nulls last,answer.updated_at desc limit 1)
  ) into marker;

  if marker in ('week-10-fishbone-complete-v1','week-10-pareto-puzzle-v1') then return public.get_week10_student_contract(target_pin,target_student_id); end if;
  if marker in ('week-10-problem-funnel-v2','week-10-quality-operation-v2') then return public.get_week10_student_contract_v2(target_pin,target_student_id); end if;
  if marker in ('week-10-error-hunt-v3','week-10-domino-effect-v3') then return public.get_week10_student_contract_v3(target_pin,target_student_id); end if;
  if marker='week-10-loss-chase-v4' and s.current_module=2 then
    seed:=format('%s:%s:%s:10:2:%s',s.id,st.id,st.student_number,s.current_run_number);
    ids:=public.week10_expected_question_ids_v4(seed);
    return jsonb_build_object('version','v4','gameId','week-10-loss-chase-v4','moduleId',2,'runNumber',s.current_run_number,'questionIds',to_jsonb(ids));
  end if;

  if s.module_started_at is null or s.module_started_at<=public.week10_v4_cutover_at() then
    return public.get_week10_student_contract_v3(target_pin,target_student_id);
  end if;
  if s.current_module=1 then return public.get_week10_student_contract_v3(target_pin,target_student_id); end if;
  seed:=format('%s:%s:%s:10:2:%s',s.id,st.id,st.student_number,s.current_run_number);
  ids:=public.week10_expected_question_ids_v4(seed);
  if cardinality(ids)<>5 then raise exception 'Week 10 v4 scenario contract is incomplete'; end if;
  return jsonb_build_object('version','v4','gameId','week-10-loss-chase-v4','moduleId',2,'runNumber',s.current_run_number,'questionIds',to_jsonb(ids));
end;
$$;

-- Each open serializes with existing draft saves by locking the session row.
-- The same folder is idempotent/free; only the first three distinct folders
-- for the current question are persisted in the existing module_drafts row.
create or replace function public.week10_open_loss_chase_file_v4(target_pin text,target_student_id uuid,target_question_id text,target_folder_id text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare s public.sessions%rowtype; st public.students%rowtype; draft public.module_drafts%rowtype; expected text[]; seed text;
  opened jsonb; opened_ids text[]; next_ids text[]; marker text; next_payload jsonb; file_data jsonb; stage_no int;
begin
  select * into s from public.sessions where pin_code=btrim(coalesce(target_pin,'')) and is_active for update;
  if s.id is null then raise exception 'Session was not found'; end if;
  if s.selected_week<>10 or s.current_module<>2 or s.current_run_number<1 or not s.is_module_started then raise exception 'Kayıp Peşinde is not active'; end if;
  if s.module_started_at is null or s.module_started_at<=public.week10_v4_cutover_at() then raise exception 'This Week 10 run uses a previous contract'; end if;
  if target_folder_id not in ('A','B','C','D') then raise exception 'Invalid folder'; end if;
  select * into st from public.students where id=target_student_id and session_id=s.id;
  if st.id is null then raise exception 'Student does not belong to this session'; end if;
  seed:=format('%s:%s:%s:10:2:%s',s.id,st.id,st.student_number,s.current_run_number);
  expected:=public.week10_expected_question_ids_v4(seed);
  if target_question_id is null or not target_question_id=any(expected) then raise exception 'Question is not part of this run'; end if;
  if exists(select 1 from public.submissions sub where sub.session_id=s.id and sub.student_id=st.id and sub.week_id=10 and sub.module_id=2 and sub.run_number=s.current_run_number and sub.is_submitted) then raise exception 'This run was already submitted'; end if;
  select * into draft from public.module_drafts d where d.session_id=s.id and d.student_number=st.student_number and d.week_id=10 and d.module_id=2 and d.run_number=s.current_run_number for update;
  marker:=draft.payload->>'gameId';
  if marker is not null and marker<>'week-10-loss-chase-v4' then raise exception 'This run already has a different game contract'; end if;
  opened:=case when jsonb_typeof(draft.payload->'openedFolderIdsByQuestion')='object' then draft.payload->'openedFolderIdsByQuestion' else '{}'::jsonb end;
  if jsonb_typeof(opened->target_question_id)='array' then
    select array_agg(e.value) into opened_ids from jsonb_array_elements_text(opened->target_question_id) as e(value);
  else opened_ids:='{}'; end if;
  opened_ids:=coalesce(opened_ids,'{}');
  if target_folder_id=any(opened_ids) then
    file_data:=public.week10_loss_chase_file_v4(target_question_id,target_folder_id);
    return file_data||jsonb_build_object('openedFolderIds',to_jsonb(opened_ids));
  end if;
  if cardinality(opened_ids)>=3 then raise exception 'All three file opens for this question have been used'; end if;
  next_ids:=array_append(opened_ids,target_folder_id);
  opened:=opened||jsonb_build_object(target_question_id,to_jsonb(next_ids));
  seed:=format('%s:%s:%s:10:2:%s',s.id,st.id,st.student_number,s.current_run_number);
  expected:=public.week10_expected_question_ids_v4(seed);
  stage_no:=greatest(coalesce(array_position(expected,target_question_id),1),1);
  next_payload:=coalesce(draft.payload,'{}'::jsonb)||jsonb_build_object(
    'gameId','week-10-loss-chase-v4','seedKey',seed,'selectedQuestionIds',to_jsonb(expected),
    'openedFolderIdsByQuestion',opened,'answers',coalesce(draft.payload->'answers','[]'::jsonb),
    'currentIndex',greatest(coalesce((draft.payload->>'currentIndex')::int,stage_no-1),stage_no-1)
  );
  if draft.session_id is null then
    insert into public.module_drafts(session_id,student_id,student_number,week_id,module_id,run_number,stage,payload,score,answered_count,revision,updated_at)
    values(s.id,st.id,st.student_number,10,2,s.current_run_number,stage_no,next_payload,0,0,1,timezone('utc',now()));
  else
    update public.module_drafts set payload=next_payload,stage=greatest(stage,stage_no),revision=revision+1,updated_at=timezone('utc',now())
    where session_id=s.id and student_number=st.student_number and week_id=10 and module_id=2 and run_number=s.current_run_number;
  end if;
  file_data:=public.week10_loss_chase_file_v4(target_question_id,target_folder_id);
  return file_data||jsonb_build_object('openedFolderIds',to_jsonb(next_ids));
end;
$$;

revoke all on function public.week10_v4_cutover_at() from public,anon,authenticated;
revoke all on function public.week10_expected_question_ids_v4(text) from public,anon,authenticated;
revoke all on function public.week10_loss_chase_records_v4(text) from public,anon,authenticated;
revoke all on function public.week10_loss_chase_file_v4(text,text) from public,anon,authenticated;
revoke all on function public.week10_loss_chase_question_score_v4(text,jsonb,jsonb) from public,anon,authenticated;
revoke all on function public.week10_module_score_v4(jsonb) from public,anon,authenticated;
revoke all on function public.week10_bind_student_payload(uuid,uuid,text,int,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.week10_v4_cutover_at() to service_role;
grant execute on function public.week10_expected_question_ids_v4(text) to service_role;
grant execute on function public.week10_loss_chase_records_v4(text) to service_role;
grant execute on function public.week10_loss_chase_file_v4(text,text) to service_role;
grant execute on function public.week10_loss_chase_question_score_v4(text,jsonb,jsonb) to service_role;
grant execute on function public.week10_module_score_v4(jsonb) to service_role;
grant execute on function public.week10_bind_student_payload(uuid,uuid,text,int,bigint,jsonb) to service_role;
revoke all on function public.get_week10_student_contract_v4(text,uuid) from public;
grant execute on function public.get_week10_student_contract_v4(text,uuid) to anon,authenticated;
revoke all on function public.week10_open_loss_chase_file_v4(text,uuid,text,text) from public;
grant execute on function public.week10_open_loss_chase_file_v4(text,uuid,text,text) to anon,authenticated;

-- Read-only-data invariants: all 25 cases have 4 × 5 rows and every possible
-- three-folder combination preserves both full-data top-two decisions.
do $check$
declare qid text; excluded text; metric text; visible_best bigint; full_best bigint; invalid_pairs int; row_count int; seed text:='00000000-0000-0000-0000-000000000001:00000000-0000-0000-0000-000000000002:123:10:2:1';
begin
  if cardinality(public.week10_expected_question_ids_v4(seed))<>5
    or cardinality(array(select distinct public.week10_v3_pool(id) from unnest(public.week10_expected_question_ids_v4(seed)) as selected(id)))<>5 then
    raise exception 'Week 10 v4 pool selection invariant failed';
  end if;
  for qid in select unnest(array[
    'DE-MFG-01','DE-MFG-02','DE-MFG-03','DE-MFG-04','DE-MFG-05',
    'DE-LOG-01','DE-LOG-02','DE-LOG-03','DE-LOG-04','DE-LOG-05',
    'DE-SVC-01','DE-SVC-02','DE-SVC-03','DE-SVC-04','DE-SVC-05',
    'DE-SYS-01','DE-SYS-02','DE-SYS-03','DE-SYS-04','DE-SYS-05',
    'DE-ADM-01','DE-ADM-02','DE-ADM-03','DE-ADM-04','DE-ADM-05'])
  loop
    select count(*) into row_count from public.week10_loss_chase_records_v4(qid);
    if row_count<>20 or (select count(distinct folder_id) from public.week10_loss_chase_records_v4(qid))<>4
      or (select count(distinct category_id) from public.week10_loss_chase_records_v4(qid))<>5
      or exists(select 1 from public.week10_loss_chase_records_v4(qid) r where r.incident_count<0 or r.unit_loss<1) then
      raise exception 'Week 10 v4 record matrix invalid for %',qid;
    end if;
    for metric in select unnest(array['count','loss']) loop
      with full_totals as (
        select r.category_id,sum(case when metric='count' then r.incident_count::bigint else r.incident_count::bigint*r.unit_loss::bigint end) val
        from public.week10_loss_chase_records_v4(qid) r group by r.category_id
      ), full_pairs as (
        select a.category_id a,b.category_id b,a.val+b.val pair_value from full_totals a join full_totals b on a.category_id<b.category_id
      ) select max(pair_value) into full_best from full_pairs;
      for excluded in select unnest(array['A','B','C','D']) loop
        with visible_totals as (
          select r.category_id,sum(case when metric='count' then r.incident_count::bigint else r.incident_count::bigint*r.unit_loss::bigint end) val
          from public.week10_loss_chase_records_v4(qid) r where r.folder_id<>excluded group by r.category_id
        ), visible_pairs as (
          select a.category_id a,b.category_id b,a.val+b.val pair_value from visible_totals a join visible_totals b on a.category_id<b.category_id
        ) select max(pair_value) into visible_best from visible_pairs;
        with full_totals as (
          select r.category_id,sum(case when metric='count' then r.incident_count::bigint else r.incident_count::bigint*r.unit_loss::bigint end) val
          from public.week10_loss_chase_records_v4(qid) r group by r.category_id
        ), visible_totals as (
          select r.category_id,sum(case when metric='count' then r.incident_count::bigint else r.incident_count::bigint*r.unit_loss::bigint end) val
          from public.week10_loss_chase_records_v4(qid) r where r.folder_id<>excluded group by r.category_id
        ), visible_pairs as (
          select a.category_id a,b.category_id b,a.val+b.val pair_value from visible_totals a join visible_totals b on a.category_id<b.category_id
        ) select count(*) into invalid_pairs from visible_pairs p join full_totals a on a.category_id=p.a join full_totals b on b.category_id=p.b
          where p.pair_value=visible_best and a.val+b.val<>full_best;
        if invalid_pairs>0 then raise exception 'Week 10 v4 three-folder priority fairness failed for % / % / excluding %',qid,metric,excluded; end if;
      end loop;
    end loop;
    if public.week10_loss_chase_question_score_v4(qid,'["A","B","C"]'::jsonb,
      (select jsonb_agg(category_id order by metric_total desc,category_id) from (
        select r.category_id,sum(case when r.goal_metric='count' then r.incident_count::bigint else r.incident_count::bigint*r.unit_loss::bigint end) metric_total
        from public.week10_loss_chase_records_v4(qid) r group by r.category_id order by metric_total desc,category_id limit 2) top_two))<>100 then
      raise exception 'Week 10 v4 perfect answer failed for %',qid;
    end if;
    if public.week10_loss_chase_question_score_v4(qid,'["A","A","C"]'::jsonb,'["DE-MFG-01-C1","DE-MFG-01-C2"]'::jsonb)<>0
      or public.week10_loss_chase_question_score_v4(qid,'["A","B","C"]'::jsonb,'["foreign","DE-MFG-01-C2"]'::jsonb)<>0
      or public.week10_loss_chase_question_score_v4(qid,'["A","B","C"]'::jsonb,'["DE-MFG-01-C1"]'::jsonb)<>0 then
      raise exception 'Week 10 v4 invalid selection was not rejected for %',qid;
    end if;
  end loop;
  if public.week10_loss_chase_question_score_v4('DE-MFG-01','["A","B","C"]'::jsonb,'["DE-MFG-01-C1","DE-MFG-01-C2"]'::jsonb)=999
    or public.week10_module_score_v1('{}'::jsonb) is null or public.week10_module_score_v2('{}'::jsonb) is null
    or public.week10_module_score_v3('{}'::jsonb) is null then raise exception 'Week 10 scoring compatibility invariant failed'; end if;
  if has_function_privilege('anon','public.week10_loss_chase_records_v4(text)','EXECUTE')
    or has_function_privilege('authenticated','public.week10_module_score_v4(jsonb)','EXECUTE')
    or not has_function_privilege('anon','public.week10_open_loss_chase_file_v4(text,uuid,text,text)','EXECUTE') then
    raise exception 'Week 10 v4 function grants are not least-privileged';
  end if;
end;
$check$;
