
-- Admin role helper
create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(
    (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$$;

grant execute on function public.is_admin() to authenticated;

-- Admin audit logs
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references auth.users(id),
  action text not null,
  target_type text not null,
  target_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.admin_audit_logs enable row level security;

create policy "Admins can read audit logs"
on public.admin_audit_logs
for select
to authenticated
using (public.is_admin());

create policy "Admins can insert audit logs"
on public.admin_audit_logs
for insert
to authenticated
with check (
  public.is_admin()
  and admin_id = (select auth.uid())
);

create index if not exists admin_audit_logs_created_at_idx
on public.admin_audit_logs(created_at desc);

create index if not exists admin_audit_logs_admin_id_idx
on public.admin_audit_logs(admin_id);
