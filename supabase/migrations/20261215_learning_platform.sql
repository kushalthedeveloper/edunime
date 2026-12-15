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
