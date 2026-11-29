-- Week 9 v2 contracts. Existing v1 runs and scores remain pinned to v1.
-- This migration intentionally leaves the shared session RPCs untouched.

create table if not exists public.week9_runs (
  session_id uuid not null references public.sessions(id) on delete cascade,
  module_id int not null check (module_id in (1, 2)),
  run_number bigint not null check (run_number >= 0),
  content_version text not null check (content_version in ('v1', 'v2')),
  created_at timestamptz not null default now(),
  primary key (session_id, module_id, run_number)
);

create table if not exists public.week9_v2_answer_keys (
  module_id int not null check (module_id in (1, 2)),
  question_id text not null,
  pool_id text,
  stage_number int,
  correct_choice text not null,
  primary key (module_id, question_id),
  check ((module_id = 1 and pool_id is null and stage_number between 1 and 5)
    or (module_id = 2 and pool_id between 'A' and 'E' and stage_number is null))
);

-- Seeded from the approved JSON reference files. Correct IDs are never returned
-- by the student contract RPC.
insert into public.week9_v2_answer_keys(module_id, question_id, pool_id, stage_number, correct_choice) values
  (1, 'F01-01', null, 1, 'F01-01:o1'),
  (1, 'F01-02', null, 1, 'F01-02:o1'),
  (1, 'F01-03', null, 1, 'F01-03:o3'),
  (1, 'F01-04', null, 1, 'F01-04:o3'),
  (1, 'F01-05', null, 1, 'F01-05:o1'),
  (1, 'F02-01', null, 2, 'F02-01:o3'),
  (1, 'F02-02', null, 2, 'F02-02:o3'),
  (1, 'F02-03', null, 2, 'F02-03:o1'),
  (1, 'F02-04', null, 2, 'F02-04:o3'),
  (1, 'F02-05', null, 2, 'F02-05:o2'),
  (1, 'F03-01', null, 3, 'F03-01:o1'),
  (1, 'F03-02', null, 3, 'F03-02:o2'),
  (1, 'F03-03', null, 3, 'F03-03:o3'),
  (1, 'F03-04', null, 3, 'F03-04:o2'),
  (1, 'F03-05', null, 3, 'F03-05:o2'),
  (1, 'F04-01', null, 4, 'F04-01:o3'),
  (1, 'F04-02', null, 4, 'F04-02:o2'),
  (1, 'F04-03', null, 4, 'F04-03:o3'),
  (1, 'F04-04', null, 4, 'F04-04:o3'),
  (1, 'F04-05', null, 4, 'F04-05:o1'),
  (1, 'F05-01', null, 5, 'F05-01:o2'),
  (1, 'F05-02', null, 5, 'F05-02:o3'),
  (1, 'F05-03', null, 5, 'F05-03:o1'),
  (1, 'F05-04', null, 5, 'F05-04:o2'),
  (1, 'F05-05', null, 5, 'F05-05:o3'),
  (2, 'A01', 'A', null, 'accept'),
  (2, 'A02', 'A', null, 'accept'),
  (2, 'A03', 'A', null, 'accept'),
  (2, 'A04', 'A', null, 'accept'),
  (2, 'A05', 'A', null, 'accept'),
  (2, 'A06', 'A', null, 'reject'),
  (2, 'A07', 'A', null, 'reject'),
  (2, 'A08', 'A', null, 'reject'),
  (2, 'A09', 'A', null, 'reject'),
  (2, 'A10', 'A', null, 'reject'),
  (2, 'B01', 'B', null, 'accept'),
  (2, 'B02', 'B', null, 'accept'),
  (2, 'B03', 'B', null, 'accept'),
  (2, 'B04', 'B', null, 'accept'),
  (2, 'B05', 'B', null, 'accept'),
  (2, 'B06', 'B', null, 'reject'),
  (2, 'B07', 'B', null, 'reject'),
  (2, 'B08', 'B', null, 'reject'),
  (2, 'B09', 'B', null, 'reject'),
  (2, 'B10', 'B', null, 'reject'),
  (2, 'C01', 'C', null, 'accept'),
  (2, 'C02', 'C', null, 'accept'),
  (2, 'C03', 'C', null, 'accept'),
  (2, 'C04', 'C', null, 'accept'),
  (2, 'C05', 'C', null, 'accept'),
  (2, 'C06', 'C', null, 'reject'),
  (2, 'C07', 'C', null, 'reject'),
  (2, 'C08', 'C', null, 'reject'),
  (2, 'C09', 'C', null, 'reject'),
  (2, 'C10', 'C', null, 'reject'),
  (2, 'D01', 'D', null, 'accept'),
  (2, 'D02', 'D', null, 'accept'),
  (2, 'D03', 'D', null, 'accept'),
  (2, 'D04', 'D', null, 'accept'),
  (2, 'D05', 'D', null, 'accept'),
  (2, 'D06', 'D', null, 'reject'),
  (2, 'D07', 'D', null, 'reject'),
  (2, 'D08', 'D', null, 'reject'),
  (2, 'D09', 'D', null, 'reject'),
  (2, 'D10', 'D', null, 'reject'),
  (2, 'E01', 'E', null, 'accept'),
  (2, 'E02', 'E', null, 'accept'),
  (2, 'E03', 'E', null, 'accept'),
  (2, 'E04', 'E', null, 'accept'),
  (2, 'E05', 'E', null, 'accept'),
  (2, 'E06', 'E', null, 'reject'),
  (2, 'E07', 'E', null, 'reject'),
  (2, 'E08', 'E', null, 'reject'),
  (2, 'E09', 'E', null, 'reject'),
  (2, 'E10', 'E', null, 'reject');

create table if not exists public.week9_v2_student_contracts (
  session_id uuid not null,
  student_id uuid not null references public.students(id) on delete cascade,
  module_id int not null check (module_id in (1, 2)),
  run_number bigint not null,
  content_version text not null check (content_version in ('v1', 'v2')),
  pool_id text,
  question_ids text[] not null default '{}',
  option_ids jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  primary key (session_id, student_id, module_id, run_number),
  foreign key (session_id, module_id, run_number)
    references public.week9_runs(session_id, module_id, run_number) on delete cascade,
  check ((content_version = 'v1' and pool_id is null and cardinality(question_ids) = 0)
    or (content_version = 'v2' and module_id = 1 and pool_id is null and cardinality(question_ids) = 5)
    or (content_version = 'v2' and module_id = 2 and pool_id between 'A' and 'E' and cardinality(question_ids) = 10))
);

alter table public.week9_runs enable row level security;
alter table public.week9_v2_answer_keys enable row level security;
alter table public.week9_v2_student_contracts enable row level security;
revoke all on public.week9_runs, public.week9_v2_answer_keys, public.week9_v2_student_contracts from public, anon, authenticated;
grant select, insert on public.week9_runs, public.week9_v2_student_contracts to service_role;
grant select, insert on public.week9_v2_answer_keys to service_role;

create or replace function public.week9_register_new_run_v2()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.selected_week = 9 and new.current_module in (1, 2) and new.current_run_number > old.current_run_number then
    insert into public.week9_runs(session_id, module_id, run_number, content_version)
    -- The shared start RPC is also used by older browser tabs. New runs are
    -- legacy-safe by default; the v2 teacher route explicitly upgrades them.
    values (new.id, new.current_module, new.current_run_number, 'v1')
    on conflict (session_id, module_id, run_number) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists week9_register_new_run_v2 on public.sessions;
create trigger week9_register_new_run_v2
after update of current_run_number on public.sessions
for each row execute function public.week9_register_new_run_v2();

-- Any run that was already current when this migration lands remains v1.
insert into public.week9_runs (session_id, module_id, run_number, content_version)
select id, current_module, current_run_number, 'v1'
from public.sessions
where selected_week = 9 and current_module in (1, 2) and current_run_number > 0
on conflict (session_id, module_id, run_number) do nothing;

-- Only an upgraded teacher client sends the explicit v2 intent. This wrapper
-- starts and versions a run in one transaction without changing shared RPCs.
create or replace function public.start_week9_v2_module(target_session_id uuid, target_module_id int)
returns public.sessions
language plpgsql security definer set search_path = public as $$
declare
  started public.sessions%rowtype;
begin
  if target_module_id is null or target_module_id not in (1, 2) then raise exception 'Invalid Week 9 v2 module'; end if;
  started := public.start_session_module(target_session_id, target_module_id);
  if started.selected_week <> 9 then raise exception 'Week 9 v2 start requires week 9'; end if;
  update public.week9_runs
  set content_version = 'v2'
  where session_id = target_session_id and module_id = target_module_id
    and run_number = started.current_run_number and content_version = 'v1';
  if not found then raise exception 'Week 9 v2 run registration failed'; end if;
  return started;
end;
$$;

-- Stale clients must not persist v1 payloads into a v2 run (or vice versa).
-- These guards are scoped to the two Week 9 modules; all other weeks pass through.
create or replace function public.week9_guard_payload_version()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  run_version text;
  payload_game text := new.payload ->> 'gameId';
  expected_game text;
begin
  if new.week_id is distinct from 9 or (new.module_id is distinct from 1 and new.module_id is distinct from 2) then return new; end if;
  select content_version into run_version from public.week9_runs
  where session_id = new.session_id and module_id = new.module_id and run_number = new.run_number;
  if run_version is null then raise exception 'Week 9 run version is not registered'; end if;
  expected_game := case
    when run_version = 'v1' and new.module_id = 1 then 'week-9-forest-impact-v1'
    when run_version = 'v1' and new.module_id = 2 then 'week-9-criterion-filter-v1'
    when run_version = 'v2' and new.module_id = 1 then 'week-9-forest-impact-v2'
    when run_version = 'v2' and new.module_id = 2 then 'week-9-criterion-filter-v2'
    else null
  end;
  if payload_game is distinct from expected_game then
    raise exception 'Week 9 payload version does not match the active run';
  end if;
  return new;
end;
$$;

drop trigger if exists week9_guard_draft_payload_version on public.module_drafts;
create trigger week9_guard_draft_payload_version
before insert or update on public.module_drafts
for each row execute function public.week9_guard_payload_version();

drop trigger if exists week9_guard_submission_payload_version on public.submissions;
create trigger week9_guard_submission_payload_version
before insert or update on public.submissions
for each row execute function public.week9_guard_payload_version();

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
  question_id text;
  question_index int := 0;
  option_order text[];
begin
  perform pg_advisory_xact_lock(hashtextextended(
    target_session_id::text || ':' || target_student_id::text || ':' || target_module_id::text || ':' || target_run_number::text, 0));
  select content_version into run_version
  from public.week9_runs
  where session_id = target_session_id and module_id = target_module_id and run_number = target_run_number;
  if run_version is null then raise exception 'Week 9 run contract not found'; end if;

  select * into created from public.week9_v2_student_contracts
  where session_id = target_session_id and student_id = target_student_id
    and module_id = target_module_id and run_number = target_run_number;
  if found then return created; end if;

  if run_version = 'v1' then
    insert into public.week9_v2_student_contracts(session_id, student_id, module_id, run_number, content_version)
    values (target_session_id, target_student_id, target_module_id, target_run_number, 'v1') returning * into created;
    return created;
  end if;

  if target_module_id = 1 then
    select array_agg(chosen.question_id order by chosen.stage_number) into selected_ids
    from (
      select distinct on (stage_number) question_id, stage_number
      from public.week9_v2_answer_keys
      where module_id = 1
      order by stage_number, md5(target_session_id::text || ':' || target_student_id::text || ':9:1:' || target_run_number::text || ':stage:' || stage_number::text), question_id
    ) chosen;
    foreach question_id in array selected_ids loop
      select array_agg(option_id order by md5(target_session_id::text || ':' || target_student_id::text || ':9:1:' || target_run_number::text || ':' || question_id || ':' || option_id), option_id)
      into option_order
      from unnest(array[question_id || ':o1', question_id || ':o2', question_id || ':o3']) options(option_id);
      selected_options := selected_options || jsonb_build_array(to_jsonb(option_order));
    end loop;
    insert into public.week9_v2_student_contracts(session_id, student_id, module_id, run_number, content_version, question_ids, option_ids)
    values (target_session_id, target_student_id, 1, target_run_number, 'v2', selected_ids, selected_options)
    returning * into created;
  else
    select pool_id into selected_pool
    from public.week9_v2_answer_keys
    where module_id = 2
    group by pool_id
    order by md5(target_session_id::text || ':' || target_student_id::text || ':9:2:' || target_run_number::text || ':pool:' || pool_id), pool_id
    limit 1;
    select array_agg(question_id order by md5(target_session_id::text || ':' || target_student_id::text || ':9:2:' || target_run_number::text || ':' || question_id), question_id)
    into selected_ids
    from public.week9_v2_answer_keys where module_id = 2 and pool_id = selected_pool;
    insert into public.week9_v2_student_contracts(session_id, student_id, module_id, run_number, content_version, pool_id, question_ids)
    values (target_session_id, target_student_id, 2, target_run_number, 'v2', selected_pool, selected_ids)
    returning * into created;
  end if;
  return created;
end;
$$;

create or replace function public.get_week9_student_contract(target_pin text, target_student_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  target_session public.sessions%rowtype;
  contract public.week9_v2_student_contracts%rowtype;
begin
  select * into target_session from public.sessions
  where pin_code = target_pin and is_active and selected_week = 9 and current_module in (1, 2);
  if target_session.id is null or not exists (
    select 1 from public.students where id = target_student_id and session_id = target_session.id
  ) then raise exception 'Week 9 student contract unavailable'; end if;
  contract := public.week9_prepare_student_contract(target_session.id, target_student_id,
    target_session.current_module, target_session.current_run_number);
  return jsonb_build_object(
    'version', contract.content_version,
    'moduleId', contract.module_id,
    'runNumber', contract.run_number,
    'poolId', contract.pool_id,
    'questionIds', to_jsonb(contract.question_ids),
    'optionIds', contract.option_ids
  );
end;
$$;
revoke all on function public.get_week9_student_contract(text, uuid) from public;
grant execute on function public.get_week9_student_contract(text, uuid) to anon, authenticated;

create or replace function public.week9_module_score_v2(payload jsonb)
returns int language plpgsql stable security definer set search_path = public as $$
declare
  game_id text := payload ->> 'gameId';
  module_number int := case when payload ->> 'gameId' = 'week-9-forest-impact-v2' then 1 when payload ->> 'gameId' = 'week-9-criterion-filter-v2' then 2 else null end;
  seed_parts text[] := string_to_array(payload ->> 'seedKey', ':');
  contract_session_id uuid;
  contract_student_id uuid;
  run_no bigint;
  contract public.week9_v2_student_contracts%rowtype;
  selected jsonb := payload -> 'selectedQuestionIds';
  answers jsonb := payload -> 'answers';
  answer jsonb;
  v_question_id text;
  selected_choice text;
  expected_choice text;
  answer_index int := 0;
  result int := 0;
begin
  if module_number is null or jsonb_typeof(selected) is distinct from 'array'
    or jsonb_typeof(answers) is distinct from 'array' then return 0; end if;
  if coalesce(array_length(seed_parts, 1), 0) <> 6 or seed_parts[4] <> '9'
    or seed_parts[5] <> module_number::text or seed_parts[1] !~ '^[0-9a-fA-F-]{36}$'
    or seed_parts[2] !~ '^[0-9a-fA-F-]{36}$' or seed_parts[6] !~ '^[0-9]+$' then return 0; end if;
  contract_session_id := seed_parts[1]::uuid;
  contract_student_id := seed_parts[2]::uuid;
  run_no := seed_parts[6]::bigint;
  select * into contract from public.week9_v2_student_contracts
  where week9_v2_student_contracts.session_id = contract_session_id
    and week9_v2_student_contracts.student_id = contract_student_id
    and week9_v2_student_contracts.module_id = module_number
    and week9_v2_student_contracts.run_number = run_no;
  if contract.session_id is null or contract.content_version <> 'v2'
    or not exists (select 1 from public.students where id = contract_student_id and session_id = contract.session_id
      and student_number = seed_parts[3])
    or not exists (select 1 from public.sessions where id = contract.session_id and selected_week = 9
      and current_module = module_number and current_run_number = run_no) then return 0; end if;
  if selected <> to_jsonb(contract.question_ids) or jsonb_array_length(selected) <> cardinality(contract.question_ids)
    or jsonb_array_length(answers) > cardinality(contract.question_ids) then return 0; end if;
  if module_number = 2 and payload ->> 'poolId' is distinct from contract.pool_id then return 0; end if;
  for answer in select value from jsonb_array_elements(answers) loop
    v_question_id := contract.question_ids[answer_index + 1];
    if jsonb_typeof(answer) is distinct from 'object' or answer ->> 'questionId' is distinct from v_question_id then return 0; end if;
    selected_choice := answer ->> 'choice';
    select week9_v2_answer_keys.correct_choice into expected_choice from public.week9_v2_answer_keys
      where week9_v2_answer_keys.module_id = module_number and week9_v2_answer_keys.question_id = v_question_id;
    if expected_choice is null then return 0; end if;
    if module_number = 1 then
      if not exists (select 1 from jsonb_array_elements_text(contract.option_ids -> (answer_index)) item(value) where item.value = selected_choice) then return 0; end if;
    elsif selected_choice not in ('accept', 'reject') then return 0;
    end if;
    if selected_choice = expected_choice then result := result + case when module_number = 1 then 20 else 10 end; end if;
    answer_index := answer_index + 1;
  end loop;
  return greatest(0, least(result, 100));
exception when others then return 0;
end;
$$;

-- New v2 IDs route to the v2 contract; the complete existing v1 scorer remains
-- byte-for-byte equivalent after this early branch.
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
  if game_id in ('week-9-forest-impact-v2', 'week-9-criterion-filter-v2') then
    return public.week9_module_score_v2(payload);
  end if;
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

revoke all on function public.week9_prepare_student_contract(uuid,uuid,int,bigint) from public, anon, authenticated;
revoke all on function public.week9_register_new_run_v2() from public, anon, authenticated;
revoke all on function public.start_week9_v2_module(uuid,int) from public, anon, authenticated;
revoke all on function public.week9_guard_payload_version() from public, anon, authenticated;
revoke all on function public.week9_module_score_v2(jsonb) from public, anon, authenticated;
revoke all on function public.week9_module_score_v1(jsonb) from public, anon, authenticated;
grant execute on function public.week9_prepare_student_contract(uuid,uuid,int,bigint) to service_role;
grant execute on function public.start_week9_v2_module(uuid,int) to service_role;
grant execute on function public.week9_module_score_v2(jsonb) to service_role;
grant execute on function public.week9_module_score_v1(jsonb) to service_role;

do $$
begin
  if (select count(*) from public.week9_v2_answer_keys where module_id = 1) <> 25 then raise exception 'Week 9 v2 forest answer-key count mismatch'; end if;
  if (select count(*) from public.week9_v2_answer_keys where module_id = 2) <> 50 then raise exception 'Week 9 v2 criterion answer-key count mismatch'; end if;
  if exists (select pool_id from public.week9_v2_answer_keys where module_id = 2 group by pool_id having count(*) <> 10 or count(*) filter (where correct_choice = 'accept') <> 5) then raise exception 'Week 9 v2 criterion pool contract mismatch'; end if;
end;
$$;
