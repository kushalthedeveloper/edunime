-- Prevent direct API/RPC invocation of the trigger-only SECURITY DEFINER function.
-- The Auth trigger still invokes it automatically on user creation.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
