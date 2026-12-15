-- Migration: lesson_notes_and_admin_syllabus_read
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
