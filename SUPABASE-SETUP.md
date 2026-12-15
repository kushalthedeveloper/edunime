# Supabase setup for Edunime

Project: puscunszuvpugtbwehmf (Mumbai / ap-south-1). The browser config contains only the public project URL and publishable key. Never place a service-role or secret key in the repository.

## Authentication

In Supabase Dashboard → Authentication → URL Configuration:
- Site URL: https://kushalthedeveloper.github.io
- Allowed redirect URL: https://kushalthedeveloper.github.io/edunime/account.html

Enable Email sign-in and choose the email-confirmation policy. Review confirmation and password-reset templates. Test signup, confirmation, sign-in and recovery in a real browser.

## Authorization

- Learner-owned records are protected by RLS and auth.uid().
- Published syllabus, learning content, practice questions and scholarship opportunities are readable by visitors.
- Admin writes require server-managed app_metadata.role = admin.
- Never use user-editable user_metadata for authorization.
- Practice answer keys are not readable by learners; the practice-submit Edge Function checks them server-side.

## Edge Functions

- practice-submit is deployed with JWT verification enabled.
- generate-study-material is deployed with JWT verification enabled; set GEMINI_API_KEY in Supabase Edge Function secrets to activate it. See AI-SETUP.md.
- process-reminders is deployed with its own x-edunime-cron-secret check; set EDUNIME_CRON_SECRET, RESEND_API_KEY and EMAIL_FROM, then configure pg_cron/pg_net/Vault. See REMINDERS-SETUP.md.

## Data API and security

All exposed public tables must have RLS enabled. After schema changes, verify grants, RLS policies and Supabase security/performance advisors. Never expose service-role keys in client code.

## Deployment

GitHub Pages is configured separately from Supabase. Main branch is the only active development branch. Confirm the deployed Pages URL and test the full learner flow after every major release.
