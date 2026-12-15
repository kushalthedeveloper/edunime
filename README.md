# Edunime

Edunime is a static learning platform with a Supabase-backed account and study-planning foundation.

## Current platform foundation

- Supabase Auth email/password sign-up, sign-in and password-reset request.
- Private learner profiles and multiple learning goals per account.
- Year-specific syllabus hierarchy for boards, competitive exams, scholarships, government exams and college courses.
- Personal timetable, study sessions and reminders.
- Private lesson progress and quiz-attempt records.
- Row Level Security (RLS) on every public database table.

## Supabase project

Project ref: `puscunszuvpugtbwehmf`  
Region: Mumbai (`ap-south-1`)  
Browser configuration: `supabase-config.js` contains only the project URL and publishable key. Never add a service-role or secret key to this repository.

The initial database schema was applied to the project on 2026-12-15. A schema snapshot is stored in `supabase/schema.sql`.

## Required dashboard configuration

1. In Supabase, open **Authentication → URL Configuration**.
2. Set the Site URL to `https://kushalthedeveloper.github.io`.
3. Add `https://kushalthedeveloper.github.io/edunime/account.html` to the allowed redirect URLs.
4. In **Authentication → Providers → Email**, ensure email/password sign-in is enabled. Choose whether email confirmation is required.
5. Review the email confirmation and password-reset templates before inviting learners.

## Deployment workflow

The `main` branch is the single source of truth for active development and GitHub Pages publishing. Make future project changes directly on `main`; do not create feature branches or pull requests unless the owner explicitly changes this instruction. GitHub Pages publishes from the repository's configured deployment source. Supabase Auth redirect configuration and real-browser sign-up/sign-in testing are still required before treating the platform as production-ready.

## Important limitations in this foundation

- Syllabus tables and filters are ready, but no exam syllabus has been invented or bulk-imported. Populate them only from current official board/exam documents and record source URL, academic year and verification.
- Browser reminder notifications currently work only while the planner page is open. Background push and email delivery require a scheduled server-side worker and push subscription setup.
- Admin syllabus publishing is restricted to trusted Supabase `app_metadata.role = admin`; never let a browser form assign itself admin privileges.
- Some older lesson progress remains in browser localStorage. Signed-in lesson completion and quiz attempts sync to Supabase from the lesson page.

## Security

All user-owned records are protected by RLS and scoped to `auth.uid()`. Only the publishable key is present in browser code. Keep all secret/service-role keys server-side.
