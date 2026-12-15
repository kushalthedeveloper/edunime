# Supabase setup for Edunime

Project URL and publishable key are in `supabase-config.js`. These are intentionally browser-visible. Never add a Supabase secret or service-role key.

## Auth redirect configuration

In Supabase Dashboard → Authentication → URL Configuration:
- Site URL: `https://kushalthedeveloper.github.io`
- Redirect URL: `https://kushalthedeveloper.github.io/edunime/account.html`

Enable the Email provider and choose the email-confirmation policy. Test signup, confirmation, sign-in and password reset before public release.

## Database access model

- Learner profile and personal data tables use RLS and the authenticated user's ID.
- Syllabus rows are readable only when their verification status is `published`.
- Only a trusted administrator whose server-managed `app_metadata.role` equals `admin` can insert, edit or remove syllabus rows.
- Do not use user-editable `user_metadata` to authorize administrator actions.

## Reminders

Current browser notifications require the planner page to remain open. For reliable background reminders, add a server-side scheduled worker, push-subscription storage, delivery provider, retries and opt-out controls. Do not claim background delivery until those components are deployed and tested.
