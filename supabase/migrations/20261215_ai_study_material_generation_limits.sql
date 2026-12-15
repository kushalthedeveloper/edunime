create table if not exists public.ai_generation_usage (
 user_id uuid not null references auth.users(id) on delete cascade,
 usage_date date not null default current_date,
 generation_count integer not null default 0 check(generation_count>=0),
 updated_at timestamptz not null default now(),
 primary key(user_id,usage_date)
);
alter table public.ai_generation_usage enable row level security;
create policy ai_usage_select_own on public.ai_generation_usage for select to authenticated using((select auth.uid())=user_id);
grant select on public.ai_generation_usage to authenticated;
create or replace function public.consume_ai_generation_credit(p_user_id uuid)
returns integer language plpgsql security definer set search_path = '' as $$
declare current_count integer;
begin
 insert into public.ai_generation_usage(user_id,usage_date,generation_count) values(p_user_id,current_date,1)
 on conflict(user_id,usage_date) do update set generation_count=public.ai_generation_usage.generation_count+1,updated_at=now()
 returning generation_count into current_count;
 return current_count;
end;
$$;
revoke all on function public.consume_ai_generation_credit(uuid) from public,anon,authenticated;
grant execute on function public.consume_ai_generation_credit(uuid) to service_role;
