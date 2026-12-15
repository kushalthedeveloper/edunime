## Background reminder delivery

The process-reminders Edge Function is deployed with JWT verification disabled and its own x-edunime-cron-secret check. It requires EDUNIME_CRON_SECRET, RESEND_API_KEY, and EMAIL_FROM as Edge Function secrets. Never commit these values.

1. Verify a sending domain with Resend and choose a sender address on that domain.
2. Generate a long random secret locally (for example, openssl rand -hex 32).
3. In Supabase project settings → Edge Functions → Secrets, set EDUNIME_CRON_SECRET, RESEND_API_KEY, and EMAIL_FROM for project puscunszuvpugtbwehmf.
4. Enable pg_cron, pg_net, and Vault in Database → Extensions.
5. In SQL Editor, store the same cron secret in Vault: select vault.create_secret('PASTE_THE_SAME_RANDOM_SECRET', 'edunime_cron_secret');
6. Schedule a one-minute job using cron.schedule and net.http_post to https://puscunszuvpugtbwehmf.supabase.co/functions/v1/process-reminders. Send the x-edunime-cron-secret header using the value read from vault.decrypted_secrets.
7. Inspect cron.job_run_details and Edge Function logs after scheduling.

Email delivery is not active until the Resend account/domain and secrets are configured. Browser notifications still work while the planner tab is open. Background push subscriptions are stored separately; push delivery needs VAPID keys and a push sender before it can be enabled.
