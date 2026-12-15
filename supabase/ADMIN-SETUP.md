# Trusted administrator setup

The Content Studio is protected by Supabase Auth app metadata. Do not assign roles through user-editable user_metadata or from a browser page.

1. Create and verify the owner account through Edunime's account page.
2. In Supabase Dashboard → SQL Editor, first preview the account:
   select id, email, raw_app_meta_data from auth.users where email = 'YOUR_SIGNUP_EMAIL';
3. Confirm exactly one row matches, then grant the trusted admin role:
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'YOUR_SIGNUP_EMAIL';
4. Sign out and sign in again so the refreshed session token includes app_metadata.role = admin.
5. Open admin.html. The Content Studio should show administrator access.

Never share the service-role key or use a public signup field to assign administrator privileges. Remove the role from auth.users if access must be revoked.
