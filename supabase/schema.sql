-- Edunime Supabase schema snapshot (initial setup applied 2026-12-15).
-- All public tables have RLS enabled. User-owned rows are isolated by auth.uid().
create extension if not exists pgcrypto;
create table public.profiles(id uuid primary key references auth.users(id) on delete cascade,display_name text not null default '',learner_type text not null default 'school' check(learner_type in('school','jee','neet','cuet','clat','scholarship','government_exam','college','independent')),preferred_language text not null default 'en' check(preferred_language in('en','te','hi')),timezone text not null default 'Asia/Kolkata',created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table public.learner_goals(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,goal_type text not null check(goal_type in('board','competitive_exam','scholarship','government_exam','college','personal')),goal_name text not null,board_name text,class_level text,academic_year text,target_date date,is_primary boolean not null default false,created_at timestamptz not null default now());
create index learner_goals_user_idx on public.learner_goals(user_id,is_primary desc);
create table public.syllabus_nodes(id uuid primary key default gen_random_uuid(),parent_id uuid references public.syllabus_nodes(id) on delete cascade,track_type text not null check(track_type in('board','competitive_exam','scholarship','government_exam','college')),board_name text,exam_name text,class_level text,academic_year text not null,subject text,node_type text not null check(node_type in('exam','paper','section','subject','unit','chapter','topic')),title text not null,description text,sort_order integer not null default 0,source_url text,source_published_at date,verified_at timestamptz,verification_status text not null default 'draft' check(verification_status in('draft','reviewed','published','archived')),created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create index syllabus_nodes_tree_idx on public.syllabus_nodes(track_type,academic_year,board_name,exam_name,class_level,parent_id,sort_order);
create index syllabus_nodes_published_idx on public.syllabus_nodes(verification_status,track_type,academic_year);
create table public.study_sessions(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,title text not null,description text,syllabus_node_id uuid references public.syllabus_nodes(id) on delete set null,starts_at timestamptz not null,ends_at timestamptz not null,status text not null default 'planned' check(status in('planned','completed','skipped')),created_at timestamptz not null default now(),check(ends_at>starts_at));
create index study_sessions_user_start_idx on public.study_sessions(user_id,starts_at);
create table public.reminders(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,title text not null,message text,remind_at timestamptz not null,repeat_rule text check(repeat_rule in('none','daily','weekly')),related_session_id uuid references public.study_sessions(id) on delete set null,status text not null default 'scheduled' check(status in('scheduled','sent','dismissed','cancelled')),created_at timestamptz not null default now());
create index reminders_user_time_idx on public.reminders(user_id,remind_at) where status='scheduled';
create table public.lesson_progress(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,subject_slug text not null,topic_index integer not null check(topic_index>=0),completed_at timestamptz not null default now(),unique(user_id,subject_slug,topic_index));
create index lesson_progress_user_idx on public.lesson_progress(user_id,completed_at desc);
create table public.quiz_attempts(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,subject_slug text not null,topic_title text,is_correct boolean not null,attempted_at timestamptz not null default now());
create index quiz_attempts_user_idx on public.quiz_attempts(user_id,attempted_at desc);
create table public.notification_preferences(user_id uuid primary key references auth.users(id) on delete cascade,email_enabled boolean not null default true,push_enabled boolean not null default false,reminder_lead_minutes integer not null default 10 check(reminder_lead_minutes between 0 and 1440),updated_at timestamptz not null default now());
alter table public.profiles enable row level security;alter table public.learner_goals enable row level security;alter table public.syllabus_nodes enable row level security;alter table public.study_sessions enable row level security;alter table public.reminders enable row level security;alter table public.lesson_progress enable row level security;alter table public.quiz_attempts enable row level security;alter table public.notification_preferences enable row level security;
create policy profiles_select_own on public.profiles for select to authenticated using((select auth.uid())=id);create policy profiles_insert_own on public.profiles for insert to authenticated with check((select auth.uid())=id);create policy profiles_update_own on public.profiles for update to authenticated using((select auth.uid())=id) with check((select auth.uid())=id);
create policy goals_select_own on public.learner_goals for select to authenticated using((select auth.uid())=user_id);create policy goals_insert_own on public.learner_goals for insert to authenticated with check((select auth.uid())=user_id);create policy goals_update_own on public.learner_goals for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);create policy goals_delete_own on public.learner_goals for delete to authenticated using((select auth.uid())=user_id);
create policy syllabus_read_published on public.syllabus_nodes for select to anon,authenticated using(verification_status='published');create policy syllabus_admin_insert on public.syllabus_nodes for insert to authenticated with check(((select auth.jwt())->'app_metadata'->>'role')='admin');create policy syllabus_admin_update on public.syllabus_nodes for update to authenticated using(((select auth.jwt())->'app_metadata'->>'role')='admin') with check(((select auth.jwt())->'app_metadata'->>'role')='admin');create policy syllabus_admin_delete on public.syllabus_nodes for delete to authenticated using(((select auth.jwt())->'app_metadata'->>'role')='admin');
create policy sessions_select_own on public.study_sessions for select to authenticated using((select auth.uid())=user_id);create policy sessions_insert_own on public.study_sessions for insert to authenticated with check((select auth.uid())=user_id);create policy sessions_update_own on public.study_sessions for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);create policy sessions_delete_own on public.study_sessions for delete to authenticated using((select auth.uid())=user_id);
create policy reminders_select_own on public.reminders for select to authenticated using((select auth.uid())=user_id);create policy reminders_insert_own on public.reminders for insert to authenticated with check((select auth.uid())=user_id);create policy reminders_update_own on public.reminders for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);create policy reminders_delete_own on public.reminders for delete to authenticated using((select auth.uid())=user_id);
create policy progress_select_own on public.lesson_progress for select to authenticated using((select auth.uid())=user_id);create policy progress_insert_own on public.lesson_progress for insert to authenticated with check((select auth.uid())=user_id);create policy progress_update_own on public.lesson_progress for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);create policy progress_delete_own on public.lesson_progress for delete to authenticated using((select auth.uid())=user_id);
create policy quiz_select_own on public.quiz_attempts for select to authenticated using((select auth.uid())=user_id);create policy quiz_insert_own on public.quiz_attempts for insert to authenticated with check((select auth.uid())=user_id);
create policy notification_preferences_select_own on public.notification_preferences for select to authenticated using((select auth.uid())=user_id);create policy notification_preferences_insert_own on public.notification_preferences for insert to authenticated with check((select auth.uid())=user_id);create policy notification_preferences_update_own on public.notification_preferences for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
grant select on public.syllabus_nodes to anon,authenticated;grant select,insert,update,delete on public.profiles,public.learner_goals,public.study_sessions,public.reminders,public.lesson_progress,public.quiz_attempts,public.notification_preferences to authenticated;grant insert,update,delete on public.syllabus_nodes to authenticated;
create index if not exists syllabus_nodes_parent_idx on public.syllabus_nodes(parent_id);
create index if not exists study_sessions_syllabus_node_idx on public.study_sessions(syllabus_node_id);
create index if not exists reminders_related_session_idx on public.reminders(related_session_id);

-- Added in migration lesson_notes_and_admin_syllabus_read.
create table if not exists public.lesson_notes (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 subject_slug text not null,
 topic_index integer not null check(topic_index >= 0),
 content text not null default '',
 updated_at timestamptz not null default now(),
 unique(user_id,subject_slug,topic_index)
);
alter table public.lesson_notes enable row level security;
create policy lesson_notes_select_own on public.lesson_notes for select to authenticated using((select auth.uid())=user_id);
create policy lesson_notes_insert_own on public.lesson_notes for insert to authenticated with check((select auth.uid())=user_id);
create policy lesson_notes_update_own on public.lesson_notes for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy lesson_notes_delete_own on public.lesson_notes for delete to authenticated using((select auth.uid())=user_id);
grant select,insert,update,delete on public.lesson_notes to authenticated;
create policy syllabus_admin_read on public.syllabus_nodes for select to authenticated using(((select auth.jwt())->'app_metadata'->>'role')='admin');

-- The profile trigger function is not callable through the public API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;


-- Learning platform additions (2026-12-15)
-- Edunime learning content, practice, scholarships and personal revision.
create table if not exists public.learning_content (
 id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, summary text,
 content_type text not null check(content_type in ('lesson','notes','video','worksheet','flashcard_set','mock_test','pyq','resource','announcement')),
 track_type text not null default 'general' check(track_type in ('board','competitive_exam','scholarship','government_exam','college','general')),
 board_name text, exam_name text, class_level text, subject text, academic_year text,
 language text not null default 'en' check(language in ('en','te','hi')), body jsonb not null default '{}'::jsonb,
 source_title text, source_url text, source_accessed_at date, license_note text,
 verification_status text not null default 'draft' check(verification_status in ('draft','reviewed','published','archived')),
 created_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists learning_content_browse_idx on public.learning_content(verification_status,track_type,content_type,academic_year,board_name,exam_name,class_level,subject);
alter table public.learning_content enable row level security;
create policy learning_content_public_read on public.learning_content for select to anon,authenticated using(verification_status='published');
create policy learning_content_admin_read on public.learning_content for select to authenticated using(((select auth.jwt())->'app_metadata'->>'role')='admin');
create policy learning_content_admin_insert on public.learning_content for insert to authenticated with check(((select auth.jwt())->'app_metadata'->>'role')='admin');
create policy learning_content_admin_update on public.learning_content for update to authenticated using(((select auth.jwt())->'app_metadata'->>'role')='admin') with check(((select auth.jwt())->'app_metadata'->>'role')='admin');
create policy learning_content_admin_delete on public.learning_content for delete to authenticated using(((select auth.jwt())->'app_metadata'->>'role')='admin');
grant select on public.learning_content to anon,authenticated;grant insert,update,delete on public.learning_content to authenticated;
create table if not exists public.practice_questions (
 id uuid primary key default gen_random_uuid(), content_id uuid references public.learning_content(id) on delete cascade,
 track_type text not null default 'general' check(track_type in ('board','competitive_exam','scholarship','government_exam','college','general')),
 board_name text, exam_name text, class_level text, subject text, topic text, academic_year text,
 language text not null default 'en' check(language in ('en','te','hi')),
 question_type text not null default 'mcq' check(question_type in ('mcq','true_false','short_answer')),
 prompt text not null, options jsonb not null default '[]'::jsonb,
 difficulty text not null default 'medium' check(difficulty in ('easy','medium','hard')), marks numeric(6,2) not null default 1 check(marks>=0),
 source_url text, license_note text,
 verification_status text not null default 'draft' check(verification_status in ('draft','reviewed','published','archived')),
 created_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now()
);
create index if not exists practice_questions_browse_idx on public.practice_questions(verification_status,track_type,exam_name,class_level,subject,topic,difficulty);
alter table public.practice_questions enable row level security;
create policy practice_questions_public_read on public.practice_questions for select to anon,authenticated using(verification_status='published');
create policy practice_questions_admin_read on public.practice_questions for select to authenticated using(((select auth.jwt())->'app_metadata'->>'role')='admin');
create policy practice_questions_admin_insert on public.practice_questions for insert to authenticated with check(((select auth.jwt())->'app_metadata'->>'role')='admin');
create policy practice_questions_admin_update on public.practice_questions for update to authenticated using(((select auth.jwt())->'app_metadata'->>'role')='admin') with check(((select auth.jwt())->'app_metadata'->>'role')='admin');
create policy practice_questions_admin_delete on public.practice_questions for delete to authenticated using(((select auth.jwt())->'app_metadata'->>'role')='admin');
grant select on public.practice_questions to anon,authenticated;grant insert,update,delete on public.practice_questions to authenticated;
create table if not exists public.practice_answer_keys (question_id uuid primary key references public.practice_questions(id) on delete cascade,answer jsonb not null,explanation text,updated_at timestamptz not null default now());
alter table public.practice_answer_keys enable row level security;
revoke all on public.practice_answer_keys from public,anon;
grant select,insert,update,delete on public.practice_answer_keys to authenticated,service_role;
create policy practice_answer_keys_admin_select on public.practice_answer_keys for select to authenticated using(((select auth.jwt())->'app_metadata'->>'role')='admin');
create policy practice_answer_keys_admin_insert on public.practice_answer_keys for insert to authenticated with check(((select auth.jwt())->'app_metadata'->>'role')='admin');
create policy practice_answer_keys_admin_update on public.practice_answer_keys for update to authenticated using(((select auth.jwt())->'app_metadata'->>'role')='admin') with check(((select auth.jwt())->'app_metadata'->>'role')='admin');
create policy practice_answer_keys_admin_delete on public.practice_answer_keys for delete to authenticated using(((select auth.jwt())->'app_metadata'->>'role')='admin');
revoke insert on public.practice_attempts from authenticated;
drop policy if exists practice_attempts_insert_own on public.practice_attempts;
create table if not exists public.user_bookmarks (id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,content_id uuid not null references public.learning_content(id) on delete cascade,created_at timestamptz not null default now(),unique(user_id,content_id));
alter table public.user_bookmarks enable row level security;
create policy bookmarks_select_own on public.user_bookmarks for select to authenticated using((select auth.uid())=user_id);
create policy bookmarks_insert_own on public.user_bookmarks for insert to authenticated with check((select auth.uid())=user_id);
create policy bookmarks_delete_own on public.user_bookmarks for delete to authenticated using((select auth.uid())=user_id);
grant select,insert,delete on public.user_bookmarks to authenticated;
create table if not exists public.user_flashcards (id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,deck_name text not null,front text not null,back text not null,subject text,next_review_at timestamptz not null default now(),interval_days integer not null default 0 check(interval_days>=0),ease_factor numeric(4,2) not null default 2.5 check(ease_factor between 1.3 and 3.0),created_at timestamptz not null default now());
create index if not exists user_flashcards_review_idx on public.user_flashcards(user_id,next_review_at);
alter table public.user_flashcards enable row level security;
create policy flashcards_select_own on public.user_flashcards for select to authenticated using((select auth.uid())=user_id);
create policy flashcards_insert_own on public.user_flashcards for insert to authenticated with check((select auth.uid())=user_id);
create policy flashcards_update_own on public.user_flashcards for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy flashcards_delete_own on public.user_flashcards for delete to authenticated using((select auth.uid())=user_id);
grant select,insert,update,delete on public.user_flashcards to authenticated;
create table if not exists public.scholarship_opportunities (id uuid primary key default gen_random_uuid(),title text not null,provider text not null,description text,eligibility text,award_details text,deadline date,application_url text not null,official_source_url text not null,academic_year text not null,state_name text,category text,verification_status text not null default 'draft' check(verification_status in ('draft','reviewed','published','archived')),verified_at timestamptz,created_at timestamptz not null default now());
create index if not exists scholarships_browse_idx on public.scholarship_opportunities(verification_status,deadline,state_name,academic_year);
alter table public.scholarship_opportunities enable row level security;
create policy scholarships_public_read on public.scholarship_opportunities for select to anon,authenticated using(verification_status='published');
create policy scholarships_admin_read on public.scholarship_opportunities for select to authenticated using(((select auth.jwt())->'app_metadata'->>'role')='admin');
create policy scholarships_admin_insert on public.scholarship_opportunities for insert to authenticated with check(((select auth.jwt())->'app_metadata'->>'role')='admin');
create policy scholarships_admin_update on public.scholarship_opportunities for update to authenticated using(((select auth.jwt())->'app_metadata'->>'role')='admin') with check(((select auth.jwt())->'app_metadata'->>'role')='admin');
create policy scholarships_admin_delete on public.scholarship_opportunities for delete to authenticated using(((select auth.jwt())->'app_metadata'->>'role')='admin');
grant select on public.scholarship_opportunities to anon,authenticated;grant insert,update,delete on public.scholarship_opportunities to authenticated;
create table if not exists public.push_subscriptions (id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,endpoint text not null,p256dh text not null,auth_secret text not null,created_at timestamptz not null default now(),unique(user_id,endpoint));
alter table public.push_subscriptions enable row level security;
create policy push_subscriptions_select_own on public.push_subscriptions for select to authenticated using((select auth.uid())=user_id);
create policy push_subscriptions_insert_own on public.push_subscriptions for insert to authenticated with check((select auth.uid())=user_id);
create policy push_subscriptions_delete_own on public.push_subscriptions for delete to authenticated using((select auth.uid())=user_id);
grant select,insert,delete on public.push_subscriptions to authenticated;


-- AI generation quota (2026-12-15)
create table if not exists public.ai_generation_usage (
 user_id uuid not null references auth.users(id) on delete cascade,
 usage_date date not null default current_date,
 generation_count integer not null default 0 check(generation_count>=0),
 updated_at timestamptz not null default now(),
 primary key(user_id,usage_date)
);
alter table public.ai_generation_usage enable row level security;
create policy ai_usage_select_own on public.ai_generation_usage for select to authenticated using((select auth.uid())=user_id);
grant select on public.ai_generation_usage to authenticated;
create or replace function public.consume_ai_generation_credit(p_user_id uuid)
returns integer language plpgsql security definer set search_path = '' as $$
declare current_count integer;
begin
 insert into public.ai_generation_usage(user_id,usage_date,generation_count) values(p_user_id,current_date,1)
 on conflict(user_id,usage_date) do update set generation_count=public.ai_generation_usage.generation_count+1,updated_at=now()
 returning generation_count into current_count;
 return current_count;
end;
$$;
revoke all on function public.consume_ai_generation_credit(uuid) from public,anon,authenticated;
grant execute on function public.consume_ai_generation_credit(uuid) to service_role;
