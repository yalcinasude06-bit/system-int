-- Week 10 v3 only: Hata Avi / Domino Etkisi. No tables, triggers, policies, or
-- session rows are created or modified. Existing v1/v2 score paths remain.
do $guard$
declare score_def text := pg_get_functiondef('public.week10_module_score(jsonb)'::regprocedure);
  bind_def text := pg_get_functiondef('public.week10_bind_student_payload(uuid,uuid,text,int,bigint,jsonb)'::regprocedure);
begin
  if to_regprocedure('public.get_week10_student_contract_v2(text,uuid)') is null
    or position('week10_module_score_v2' in score_def)=0
    or position('week10_module_score_v1' in score_def)=0
    or position('week-10-problem-funnel-v2' in bind_def)=0
    or position('week-10-quality-operation-v2' in bind_def)=0 then
    raise exception 'Unexpected Week 10 v1/v2 RPC base; refusing v3 migration';
  end if;
end;
$guard$;

create or replace function public.week10_v3_pool(target_question_id text)
returns text language sql immutable set search_path=public as $$
 select case
  when target_question_id ~ '^(EH|DE)-MFG-' then 'production'
  when target_question_id ~ '^(EH|DE)-LOG-' then 'logistics'
  when target_question_id ~ '^(EH|DE)-SVC-' then 'services'
  when target_question_id ~ '^(EH|DE)-SYS-' then 'information-technology'
  when target_question_id ~ '^EH-ADM-' then 'retail-services'
  when target_question_id ~ '^DE-ADM-' then 'work-processes'
  else null end;
$$;

create or replace function public.week10_expected_question_ids_v3(target_seed text, target_module_id int)
returns text[] language sql immutable set search_path=public as $$
 with ids(question_id) as (values
  ('EH-MFG-01'),('EH-MFG-02'),('EH-MFG-03'),('EH-MFG-04'),('EH-MFG-05'),
  ('EH-LOG-01'),('EH-LOG-02'),('EH-LOG-03'),('EH-LOG-04'),('EH-LOG-05'),
  ('EH-SVC-01'),('EH-SVC-02'),('EH-SVC-03'),('EH-SVC-04'),('EH-SVC-05'),
  ('EH-SYS-01'),('EH-SYS-02'),('EH-SYS-03'),('EH-SYS-04'),('EH-SYS-05'),
  ('EH-ADM-01'),('EH-ADM-02'),('EH-ADM-03'),('EH-ADM-04'),('EH-ADM-05'),
  ('DE-MFG-01'),('DE-MFG-02'),('DE-MFG-03'),('DE-MFG-04'),('DE-MFG-05'),
  ('DE-LOG-01'),('DE-LOG-02'),('DE-LOG-03'),('DE-LOG-04'),('DE-LOG-05'),
  ('DE-SVC-01'),('DE-SVC-02'),('DE-SVC-03'),('DE-SVC-04'),('DE-SVC-05'),
  ('DE-SYS-01'),('DE-SYS-02'),('DE-SYS-03'),('DE-SYS-04'),('DE-SYS-05'),
  ('DE-ADM-01'),('DE-ADM-02'),('DE-ADM-03'),('DE-ADM-04'),('DE-ADM-05')
 ), chosen as (
  select distinct on (public.week10_v3_pool(ids.question_id)) public.week10_v3_pool(ids.question_id) pool_id, ids.question_id
  from ids where public.week10_v3_pool(ids.question_id) is not null
   and ((target_module_id=1 and ids.question_id like 'EH-%') or (target_module_id=2 and ids.question_id like 'DE-%'))
  order by public.week10_v3_pool(ids.question_id), md5(coalesce(target_seed,'')||':'||public.week10_v3_pool(ids.question_id)||':'||ids.question_id), ids.question_id
 ) select coalesce(array_agg(question_id order by pool_id),'{}'::text[]) from chosen;
$$;

create or replace function public.week10_domino_values_v3(target_question_id text)
returns int[] language sql immutable set search_path=public as $$
 select public.week10_quality_counts(regexp_replace(target_question_id,'^DE-','QO-'));
$$;
create or replace function public.week10_domino_target_v3(target_question_id text)
returns int language sql immutable set search_path=public as $$
 select public.week10_quality_target(regexp_replace(target_question_id,'^DE-','QO-'));
$$;

create or replace function public.week10_error_hunt_correct_ids_v3(target_question_id text)
returns text[] language sql immutable set search_path=public as $$
 select case target_question_id
 when 'EH-MFG-01' then array['EH-MFG-01-O1','EH-MFG-01-O2','EH-MFG-01-O3']
 when 'EH-MFG-02' then array['EH-MFG-02-O1','EH-MFG-02-O2','EH-MFG-02-O3']
 when 'EH-MFG-03' then array['EH-MFG-03-O1','EH-MFG-03-O2','EH-MFG-03-O3']
 when 'EH-MFG-04' then array['EH-MFG-04-O1','EH-MFG-04-O2','EH-MFG-04-O3']
 when 'EH-MFG-05' then array['EH-MFG-05-O1','EH-MFG-05-O2','EH-MFG-05-O3']
 when 'EH-LOG-01' then array['EH-LOG-01-O1','EH-LOG-01-O2','EH-LOG-01-O3']
 when 'EH-LOG-02' then array['EH-LOG-02-O1','EH-LOG-02-O2','EH-LOG-02-O3']
 when 'EH-LOG-03' then array['EH-LOG-03-O1','EH-LOG-03-O2','EH-LOG-03-O3']
 when 'EH-LOG-04' then array['EH-LOG-04-O1','EH-LOG-04-O2','EH-LOG-04-O3']
 when 'EH-LOG-05' then array['EH-LOG-05-O1','EH-LOG-05-O2','EH-LOG-05-O3']
 when 'EH-SVC-01' then array['EH-SVC-01-O1','EH-SVC-01-O2','EH-SVC-01-O3']
 when 'EH-SVC-02' then array['EH-SVC-02-O1','EH-SVC-02-O2','EH-SVC-02-O3']
 when 'EH-SVC-03' then array['EH-SVC-03-O1','EH-SVC-03-O2','EH-SVC-03-O3']
 when 'EH-SVC-04' then array['EH-SVC-04-O1','EH-SVC-04-O2','EH-SVC-04-O3']
 when 'EH-SVC-05' then array['EH-SVC-05-O1','EH-SVC-05-O2','EH-SVC-05-O3']
 when 'EH-SYS-01' then array['EH-SYS-01-O1','EH-SYS-01-O2','EH-SYS-01-O3']
 when 'EH-SYS-02' then array['EH-SYS-02-O1','EH-SYS-02-O2','EH-SYS-02-O3']
 when 'EH-SYS-03' then array['EH-SYS-03-O1','EH-SYS-03-O2','EH-SYS-03-O3']
 when 'EH-SYS-04' then array['EH-SYS-04-O1','EH-SYS-04-O2','EH-SYS-04-O3']
 when 'EH-SYS-05' then array['EH-SYS-05-O1','EH-SYS-05-O2','EH-SYS-05-O3']
 when 'EH-ADM-01' then array['EH-ADM-01-O1','EH-ADM-01-O2','EH-ADM-01-O3']
 when 'EH-ADM-02' then array['EH-ADM-02-O1','EH-ADM-02-O2','EH-ADM-02-O3']
 when 'EH-ADM-03' then array['EH-ADM-03-O1','EH-ADM-03-O2','EH-ADM-03-O3']
 when 'EH-ADM-04' then array['EH-ADM-04-O1','EH-ADM-04-O2','EH-ADM-04-O3']
 when 'EH-ADM-05' then array['EH-ADM-05-O1','EH-ADM-05-O2','EH-ADM-05-O3'] else null end;
$$;

create or replace function public.week10_error_hunt_question_score_v3(target_question_id text, selected_ids jsonb)
returns int language plpgsql immutable set search_path=public as $$
declare correct_ids text[]:=public.week10_error_hunt_correct_ids_v3(target_question_id); raw_id text; hits int:=0;
begin
 if correct_ids is null or jsonb_typeof(selected_ids) is distinct from 'array' or jsonb_array_length(selected_ids)<>3
  or exists(select 1 from jsonb_array_elements(selected_ids) as e(value) where jsonb_typeof(e.value)<>'string')
  or (select count(distinct value) from jsonb_array_elements_text(selected_ids) as e(value))<>3 then return 0; end if;
 for raw_id in select value from jsonb_array_elements_text(selected_ids) as e(value) loop
  if raw_id !~ ('^'||target_question_id||'-O[1-6]$') then return 0; end if;
  if raw_id=any(correct_ids) then hits:=hits+1; end if;
 end loop;
 return round(100::numeric*hits/3)::int;
end; $$;

create or replace function public.week10_domino_question_score_v3(target_question_id text, ordered_ids jsonb, chosen_end_id text)
returns int language plpgsql immutable set search_path=public as $$
declare vals int[]:=public.week10_domino_values_v3(target_question_id); target int:=public.week10_domino_target_v3(target_question_id);
 ids text[]; submitted text[]; ranked int[]; total int; chosen_index int; selected_total int:=0; matches int:=0; i int; min_k int:=0; running int:=0; ordering_score int;
begin
 if vals is null or target is null or jsonb_typeof(ordered_ids) is distinct from 'array' or jsonb_array_length(ordered_ids)<>5
  or exists(select 1 from jsonb_array_elements(ordered_ids) e(value) where jsonb_typeof(e.value)<>'string')
  or jsonb_typeof(to_jsonb(chosen_end_id)) is distinct from 'string' then return 0; end if;
 select array_agg(value order by ord) into submitted from jsonb_array_elements_text(ordered_ids) with ordinality as e(value,ord);
 ids:=array(select target_question_id||'-C'||series.n::text from generate_series(1,5) as series(n));
 if cardinality(submitted)<>5 or (select count(distinct x) from unnest(submitted) x)<>5 or not (submitted @> ids and ids @> submitted) then return 0; end if;
 chosen_index:=array_position(submitted,chosen_end_id); if chosen_index is null then return 0; end if;
 ranked:=array(select value from unnest(vals) v(value) order by value desc);
 for i in 1..5 loop
  if vals[substring(submitted[i] from '-C([1-5])$')::int]=ranked[i] then matches:=matches+1; end if;
 end loop;
 select sum(v) into total from unnest(vals) v;
 for i in 1..5 loop running:=running+ranked[i]; if running*100>=target*total then min_k:=i; exit; end if; end loop;
 for i in 1..chosen_index loop selected_total:=selected_total+vals[substring(submitted[i] from '-C([1-5])$')::int]; end loop;
 ordering_score:=round(60::numeric*matches/5)::int;
 return ordering_score + case when chosen_index=min_k and selected_total*100>=target*total then 40 else 0 end;
end; $$;

create or replace function public.week10_module_score_v3(payload jsonb)
returns int language plpgsql immutable set search_path=public as $$
declare game_id text:=payload->>'gameId'; module_id int; seed_parts text[]; expected text[]; selected jsonb:=payload->'selectedQuestionIds'; answers jsonb:=payload->'answers'; answer jsonb; qid text; points int; total_points int:=0; seen text[]:='{}';
begin
 if game_id='week-10-error-hunt-v3' then module_id:=1; elsif game_id='week-10-domino-effect-v3' then module_id:=2; else return 0; end if;
 if jsonb_typeof(payload->'seedKey') is distinct from 'string' or jsonb_typeof(selected) is distinct from 'array' or jsonb_array_length(selected)<>5
  or jsonb_typeof(answers) is distinct from 'array' or jsonb_array_length(answers)>5 then return 0; end if;
 seed_parts:=string_to_array(payload->>'seedKey',':');
 if coalesce(array_length(seed_parts,1),0)<>6 or seed_parts[4]<>'10' or seed_parts[5]<>module_id::text
   or seed_parts[1]!~'^[0-9a-fA-F-]{36}$' or seed_parts[2]!~'^[0-9a-fA-F-]{36}$' or seed_parts[6]!~'^[0-9]+$' then return 0; end if;
 expected:=public.week10_expected_question_ids_v3(payload->>'seedKey',module_id);
 if selected<>to_jsonb(expected) then return 0; end if;
 for answer in select value from jsonb_array_elements(answers) e(value) loop
  if jsonb_typeof(answer) is distinct from 'object' then return 0; end if;
  qid:=answer->>'questionId'; if qid is null or not qid=any(expected) or qid=any(seen) then return 0; end if; seen:=array_append(seen,qid);
  if module_id=1 then points:=public.week10_error_hunt_question_score_v3(qid,answer->'selectedObjectIds');
  else points:=public.week10_domino_question_score_v3(qid,answer->'orderedIds',answer->>'chosenEndId'); end if;
  total_points:=total_points+points;
 end loop;
 return round(total_points::numeric/5)::int;
end; $$;

-- Replace only the Week 10 scoring dispatcher; all established v1/v2 cases
-- retain their exact gameId routing and the shared validated RPC is untouched.
create or replace function public.week10_module_score(payload jsonb)
returns int language plpgsql immutable set search_path=public as $$
begin
 if payload->>'gameId' in ('week-10-fishbone-complete-v1','week-10-pareto-puzzle-v1') then return public.week10_module_score_v1(payload); end if;
 if payload->>'gameId' in ('week-10-problem-funnel-v2','week-10-quality-operation-v2') then return public.week10_module_score_v2(payload); end if;
 if payload->>'gameId' in ('week-10-error-hunt-v3','week-10-domino-effect-v3') then return public.week10_module_score_v3(payload); end if;
 return 0;
end; $$;

create or replace function public.week10_bind_student_payload(
 target_session_id uuid,target_student_id uuid,target_student_number text,target_module_id int,target_run_number bigint,source_payload jsonb)
returns jsonb language plpgsql immutable set search_path=public as $$
declare game_id text; seed text; ids text[];
begin
 if target_module_id not in (1,2) then return null; end if;
 game_id:=coalesce(source_payload,'{}'::jsonb)->>'gameId';
 if (target_module_id=1 and game_id not in ('week-10-fishbone-complete-v1','week-10-problem-funnel-v2','week-10-error-hunt-v3'))
   or (target_module_id=2 and game_id not in ('week-10-pareto-puzzle-v1','week-10-quality-operation-v2','week-10-domino-effect-v3')) then return null; end if;
 seed:=format('%s:%s:%s:10:%s:%s',target_session_id,target_student_id,target_student_number,target_module_id,target_run_number);
 ids:=case when game_id in ('week-10-error-hunt-v3','week-10-domino-effect-v3') then public.week10_expected_question_ids_v3(seed,target_module_id)
   when game_id in ('week-10-problem-funnel-v2','week-10-quality-operation-v2') then public.week10_expected_question_ids_v2(seed,target_module_id)
   else public.week10_expected_question_ids(seed,target_module_id) end;
 if cardinality(ids)<>5 then return null; end if;
 return coalesce(source_payload,'{}'::jsonb)||jsonb_build_object('seedKey',seed,'selectedQuestionIds',to_jsonb(ids));
end; $$;

-- This distinct endpoint is used only by the new client. Old clients continue
-- to call get_week10_student_contract_v2 and can finish their v1/v2 run.
do $contract$
declare cutover_at timestamptz:=transaction_timestamp();
begin
 execute replace($ddl$
create or replace function public.get_week10_student_contract_v3(target_pin text,target_student_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public as $$
declare s public.sessions%rowtype; st public.students%rowtype; seed text; ids text[]; game text; marker text; key jsonb; optimal jsonb;
begin
 select * into s from public.sessions where pin_code=btrim(coalesce(target_pin,'')) and is_active;
 if s.id is null then raise exception 'Session was not found'; end if;
 if s.selected_week<>10 or s.current_module not in (1,2) or s.current_run_number<1 or (not s.is_module_started and s.module_stage<3) then raise exception 'Week 10 module contract is not available'; end if;
 select * into st from public.students where id=target_student_id and session_id=s.id;
 if st.id is null then raise exception 'Student does not belong to this session'; end if;
 select coalesce(
  (select d.payload->>'gameId' from public.module_drafts d where d.session_id=s.id and d.student_id=st.id and d.week_id=10 and d.module_id=s.current_module and d.run_number=s.current_run_number order by d.revision desc limit 1),
  (select a.payload->>'gameId' from public.submissions a where a.session_id=s.id and a.student_id=st.id and a.week_id=10 and a.module_id=s.current_module and a.run_number=s.current_run_number order by a.submitted_at desc nulls last,a.updated_at desc limit 1)
 ) into marker;
 if marker in ('week-10-fishbone-complete-v1','week-10-pareto-puzzle-v1') then return public.get_week10_student_contract(target_pin,target_student_id); end if;
 if marker in ('week-10-problem-funnel-v2','week-10-quality-operation-v2') then return public.get_week10_student_contract_v2(target_pin,target_student_id); end if;
 if s.module_started_at is null and marker not in ('week-10-error-hunt-v3','week-10-domino-effect-v3') then return public.get_week10_student_contract_v2(target_pin,target_student_id); end if;
 if s.module_started_at is not null and s.module_started_at<=__CUTOVER__::timestamptz then return public.get_week10_student_contract_v2(target_pin,target_student_id); end if;
 seed:=format('%s:%s:%s:10:%s:%s',s.id,st.id,st.student_number,s.current_module,s.current_run_number);
 ids:=public.week10_expected_question_ids_v3(seed,s.current_module);
 if cardinality(ids)<>5 then raise exception 'Week 10 v3 scenario contract is incomplete'; end if;
 game:=case when s.current_module=1 then 'week-10-error-hunt-v3' else 'week-10-domino-effect-v3' end;
 if not s.is_module_started and s.module_stage>=3 then
  if s.current_module=1 then
   select jsonb_object_agg(selected.qid,to_jsonb(public.week10_error_hunt_correct_ids_v3(selected.qid))) into key from unnest(ids) as selected(qid);
  else
   with ranked as (
    select qid,cat.idx,cat.value,row_number() over(partition by qid order by cat.value desc,cat.idx) pos,
     sum(cat.value) over(partition by qid order by cat.value desc,cat.idx rows between unbounded preceding and current row) cum,sum(cat.value) over(partition by qid) ttl,
     public.week10_domino_target_v3(qid) target
    from unnest(ids) as selected(qid) cross join lateral unnest(public.week10_domino_values_v3(selected.qid)) with ordinality cat(value,idx)
   ), k as(select qid,min(pos) amount from ranked where cum*100>=target*ttl group by qid)
   select jsonb_object_agg(qid,to_jsonb(arr)) into optimal from (
    select r.qid,array_agg(r.qid||'-C'||r.idx::text order by r.pos) arr from ranked r join k using(qid) where r.pos<=k.amount group by r.qid
   ) result;
  end if;
 end if;
 return jsonb_build_object('version','v3','gameId',game,'moduleId',s.current_module,'runNumber',s.current_run_number,'questionIds',to_jsonb(ids),'answerKey',key,'optimalCategoryIds',optimal);
end; $$;
 $ddl$,'__CUTOVER__',quote_literal(cutover_at));
end; $contract$;

revoke all on function public.week10_v3_pool(text) from public,anon,authenticated;
revoke all on function public.week10_expected_question_ids_v3(text,int) from public,anon,authenticated;
revoke all on function public.week10_domino_values_v3(text) from public,anon,authenticated;
revoke all on function public.week10_domino_target_v3(text) from public,anon,authenticated;
revoke all on function public.week10_error_hunt_correct_ids_v3(text) from public,anon,authenticated;
revoke all on function public.week10_error_hunt_question_score_v3(text,jsonb) from public,anon,authenticated;
revoke all on function public.week10_domino_question_score_v3(text,jsonb,text) from public,anon,authenticated;
revoke all on function public.week10_module_score_v3(jsonb) from public,anon,authenticated;
grant execute on function public.week10_v3_pool(text) to service_role;
grant execute on function public.week10_expected_question_ids_v3(text,int) to service_role;
grant execute on function public.week10_domino_values_v3(text) to service_role;
grant execute on function public.week10_domino_target_v3(text) to service_role;
grant execute on function public.week10_error_hunt_correct_ids_v3(text) to service_role;
grant execute on function public.week10_error_hunt_question_score_v3(text,jsonb) to service_role;
grant execute on function public.week10_domino_question_score_v3(text,jsonb,text) to service_role;
grant execute on function public.week10_module_score_v3(jsonb) to service_role;
revoke all on function public.get_week10_student_contract_v3(text,uuid) from public;
grant execute on function public.get_week10_student_contract_v3(text,uuid) to anon,authenticated;

do $check$
declare seed text:='00000000-0000-0000-0000-000000000001:00000000-0000-0000-0000-000000000002:123:10:1:1';
begin
 if cardinality(public.week10_expected_question_ids_v3(seed,1))<>5 or cardinality(public.week10_expected_question_ids_v3(seed,2))<>5 then raise exception 'Week 10 v3 pool selector invariant failed'; end if;
 if public.week10_error_hunt_question_score_v3('EH-MFG-01','["EH-MFG-01-O1","EH-MFG-01-O3","EH-MFG-01-O5"]'::jsonb)<>67
  or public.week10_error_hunt_question_score_v3('EH-MFG-01','["EH-MFG-01-O1","EH-MFG-01-O3","EH-MFG-01-O2"]'::jsonb)<>100
  or public.week10_error_hunt_question_score_v3('EH-MFG-01','["EH-MFG-01-O1","EH-MFG-01-O1","EH-MFG-01-O5"]'::jsonb)<>0 then raise exception 'Week 10 error hunt scoring invariant failed'; end if;
 if public.week10_domino_question_score_v3('DE-LOG-03','["DE-LOG-03-C5","DE-LOG-03-C4","DE-LOG-03-C3","DE-LOG-03-C2","DE-LOG-03-C1"]'::jsonb,'DE-LOG-03-C2')<>100 then raise exception 'Week 10 domino scoring invariant failed'; end if;
 if public.week10_module_score_v1('{}'::jsonb) is null or public.week10_module_score_v2('{}'::jsonb) is null then raise exception 'Legacy scorer functions unavailable'; end if;
end; $check$;
