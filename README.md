# Edunime

Edunime is an India-focused learning platform for school, board, competitive-exam, scholarship, government-exam and college pathways.

## Learner experiences

- Email/password account, learner profile and multiple goals per account.
- Year-specific syllabus explorer with source, language, class, subject and verification metadata.
- Searchable learning library for lessons, notes, videos, worksheets, flashcard sets, mock tests, PYQs and resources.
- Practice centre with answer checking performed server-side; private answer keys are not sent to learner browsers.
- Timed mock tests assembled from reviewed questions, with saved attempts and explanations.
- Saved learning collection for bookmarked library resources.
- Personal flashcards with spaced-repetition scheduling.
- Study timetable, recurring reminders, lesson notes, quiz history and progress dashboard.
- AI-generated topic study materials through a server-side Gemini Edge Function (8 generations per account per day).
- Scholarship opportunity tracker and official Indian curriculum/exam portal directory.
- Installable PWA shell with offline caching for previously visited pages.

## Content integrity

Official syllabi, scholarships, exam dates and eligibility are not guessed. Admin-created records remain drafts until an authorized editor verifies the correct academic year, official source and reuse/licensing permissions. AI notes are original learning aids and must be checked against prescribed textbooks and official syllabi. Do not upload paid coaching materials or copyrighted question banks without permission.

## Supabase project

Project ref: `puscunszuvpugtbwehmf`  
Region: Mumbai (`ap-south-1`)  
The browser config contains only the public project URL and publishable key. Never commit a service-role key, Gemini API key, Resend key or cron secret.

Database migrations are in `supabase/migrations/`; schema snapshot is `supabase/schema.sql`. RLS is enabled for learner-owned and published-content tables. Admin writes require server-managed `app_metadata.role = admin`.

## Edge Functions

- `practice-submit`: validates a signed-in user, checks the private answer key and records the result.
- `generate-study-material`: calls Gemini server-side and enforces a daily account limit.
- `process-reminders`: sends scheduled reminder emails when a Resend sender and secrets are configured.

See `supabase/AI-SETUP.md`, `supabase/REMINDERS-SETUP.md` and `supabase/ADMIN-SETUP.md` for required server-side secrets, scheduling and trusted admin setup.

## Deployment workflow

The `main` branch is the single source of truth. Continue all Edunime development directly on `main`, not on feature branches or pull requests. GitHub Pages deployment depends on the repository's configured Pages settings.

## Remaining production setup and verification

1. Configure Supabase Auth Site URL and allowed redirect URL for GitHub Pages.
2. Set the `GEMINI_API_KEY` Edge Function secret to activate AI generation.
3. Set `EDUNIME_CRON_SECRET`, `RESEND_API_KEY`, and `EMAIL_FROM`; enable pg_cron, pg_net and Vault; schedule the reminder worker.
4. Assign trusted admin role through Supabase server-side app metadata; never from a browser form.
5. Populate the CMS with current official syllabi, licensed/original learning content, checked question sets and verified scholarships. A small original starter set and official portal directory are seeded; this is not a complete Classes 1–12 or exam question bank.
6. Complete real-browser signup, email confirmation, password recovery, two-user RLS isolation, practice submission, PWA and reminder end-to-end tests.

The application code and backend services are in place, but those account-specific configuration steps, content population and live end-to-end checks are still required before claiming a fully production-ready national content catalogue.
