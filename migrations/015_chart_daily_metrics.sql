-- Anonymous operational counters: no birth details, request/session identifiers,
-- IP, URLs, names, or other user data. UTC reporting day; these are requests,
-- not unique visitors. Apply separately, before enabling the server flag.
begin;

create table if not exists public.chart_daily_metrics (
  day_utc date not null,
  event text not null check (event in (
    'anonymous_known_valid', 'anonymous_known_completed', 'unknown_candidates_served'
  )),
  language text not null check (language in ('zh','en','es','fr','de','ja','ko')),
  event_count bigint not null default 0 check (event_count >= 0),
  primary key (day_utc, event, language)
);

alter table public.chart_daily_metrics enable row level security;
alter table public.chart_daily_metrics force row level security;
revoke all on table public.chart_daily_metrics from public, anon, authenticated, service_role;
grant select, insert, update on table public.chart_daily_metrics to service_role;

-- A completed request increments valid + completed together, atomically.
-- On a valid request which subsequently fails, only the valid counter moves.
-- /chart/year-facts is intentionally not instrumented: the UI requests both
-- year-facts and candidates for one unknown-time submission.
create or replace function public.record_chart_daily_metric(p_kind text, p_language text)
returns void
language plpgsql
security invoker
set search_path = pg_catalog
as $$
declare
  v_day date := (statement_timestamp() at time zone 'UTC')::date;
begin
  if p_language is null or p_language not in ('zh','en','es','fr','de','ja','ko') then
    raise exception 'INVALID_METRIC_LANGUAGE' using errcode = '22023';
  end if;
  if p_kind is null or p_kind not in (
    'anonymous_known_completed', 'anonymous_known_failed_after_validation', 'unknown_candidates_served'
  ) then
    raise exception 'INVALID_METRIC_KIND' using errcode = '22023';
  end if;

  insert into public.chart_daily_metrics (day_utc, event, language, event_count)
  select v_day, event, p_language, 1::bigint
  from unnest(case p_kind
    when 'anonymous_known_completed' then array['anonymous_known_valid','anonymous_known_completed']::text[]
    when 'anonymous_known_failed_after_validation' then array['anonymous_known_valid']::text[]
    else array['unknown_candidates_served']::text[]
  end) as events(event)
  -- Deterministic order avoids opposite lock ordering between concurrent writes.
  order by event
  on conflict (day_utc, event, language)
  do update set event_count = public.chart_daily_metrics.event_count + excluded.event_count;
end;
$$;

revoke all on function public.record_chart_daily_metric(text,text) from public, anon, authenticated, service_role;
grant execute on function public.record_chart_daily_metric(text,text) to service_role;
comment on table public.chart_daily_metrics is
  'UTC daily aggregate request counts; anonymous server-generated known-time readings and successful unknown-time candidate responses. Not unique people, not cached browser requests. No personal data.';
commit;
