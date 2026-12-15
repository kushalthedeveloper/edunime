-- Automatically create the learner profile when Supabase Auth creates a user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
 insert into public.profiles(id,display_name,learner_type,preferred_language)
 values (
  new.id,
  coalesce(new.raw_user_meta_data->>'display_name',''),
  case when coalesce(new.raw_user_meta_data->>'learner_type','school') in ('school','jee','neet','cuet','clat','scholarship','government_exam','college','independent')
    then new.raw_user_meta_data->>'learner_type' else 'school' end,
  case when coalesce(new.raw_user_meta_data->>'preferred_language','en') in ('en','te','hi')
    then new.raw_user_meta_data->>'preferred_language' else 'en' end
 )
 on conflict(id) do nothing;
 return new;
end;
$$;
revoke all on function public.handle_new_user() from public;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();
