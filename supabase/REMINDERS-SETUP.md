# Background reminder delivery

The process-reminders Edge Function is deployed. It has JWT verification disabled but requires a separate high-entropy x-edunime-cron-secret header. It sends email only when Resend is configured.

## Configure secrets

1. Verify a sending domain with Resend and choose a sender address on that verified domain.
2. Generate a long random secret locally, for example: openssl rand -hex 32.
3. In Supabase Dashboard → Project Settings → Edge Functions → Secrets, add:
   - EDUNIME_CRON_SECRET = the random secret
   - RESEND_API_KEY = your Resend API key
   - EMAIL_FROM = a sender on your verified domain
4. Never place these values in GitHub or browser JavaScript.

## Enable the scheduler

1. In Supabase Database → Extensions, enable pg_cron, pg_net and Vault.
2. In SQL Editor, store the same random secret in Vault:
   select vault.create_secret('PASTE_THE_SAME_RANDOM_SECRET', 'edunime_cron_secret');
3. Schedule the worker once per minute:

   select cron.schedule(
     'edunime-process-reminders',
     '* * * * *',
     $$
     select net.http_post(
       url := 'https://puscunszuvpugtbwehmf.supabase.co/functions/v1/process-reminders',
       headers := jsonb_build_object(
         'Content-Type','application/json',
         'x-edunime-cron-secret',
         (select decrypted_secret from vault.decrypted_secrets where name='edunime_cron_secret')
       ),
       body := '{}'::jsonb
     );
     $$
   );

4. Check cron.job_run_details and the Edge Function logs to confirm successful delivery.

## Delivery behaviour

- Learners can opt out of email reminders in the study planner.
- One-time reminders are marked sent after successful delivery.
- Daily and weekly reminders are advanced to their next due date.
- Failed deliveries remain scheduled for retry.
- Browser notifications remain available while the planner page is open.

Email delivery is not active until the Resend account/domain and all secrets are configured. Background browser push is not yet enabled; it needs VAPID keys and a separate push sender.
