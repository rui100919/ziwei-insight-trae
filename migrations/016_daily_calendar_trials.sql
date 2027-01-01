-- Server-only subscriptions; store derived pillars, no raw birth date or clear token.
-- Apply only in the authorized database after preview acceptance.
create table if not exists public.daily_calendar_trials (
 id text primary key check (id ~ '^[a-f0-9]{64}$'),
 payload jsonb not null,
 created_at timestamptz not null default now()
);
alter table public.daily_calendar_trials enable row level security;
revoke all on public.daily_calendar_trials from anon, authenticated;
grant select, insert, delete on public.daily_calendar_trials to service_role;
