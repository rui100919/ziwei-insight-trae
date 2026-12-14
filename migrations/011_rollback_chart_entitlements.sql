-- =====================================================================
-- 011 回滚：恢复到「账户级 full_report 额度」的旧口径
--
-- 用途：011 上线后发现不可接受的问题时回退。
-- 注意：
--   1. 会删除 chart_entitlements 与 orders.chart_id，命盘级绑定数据不可恢复；
--      user_entitlements 里由 011 消耗（consumed）的老额度不会自动回滚，
--      如有需要按订单人工补发（见文件末尾的排查 SQL，默认不执行）。
--   2. 回滚后必须同时回退应用代码（create_full_report 签名恢复为 17 个参数、
--      API 改回用登录客户端调用并自行消耗额度），否则生成会失败。
--   3. 顺序：先回滚应用代码或与迁移同时发布；旧函数不再读 chart_id。
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. 恢复 009 的支付函数（不依赖 chart_entitlements / chart_id）
-- ---------------------------------------------------------------------
create or replace function public.fulfill_checkout(
  p_order_id            uuid,
  p_provider_order_id   text,
  p_amount_total        numeric,
  p_currency_display    text default null,
  p_amount_tax          numeric default 0
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_benefit text;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND' using errcode = 'P0002';
  end if;

  if v_order.status = 'paid' then
    return 'already_paid';
  end if;
  if v_order.status = 'refunded' then
    raise exception 'ORDER_REFUNDED' using errcode = '23514';
  end if;
  if v_order.status <> 'pending' then
    raise exception 'ORDER_NOT_PENDING' using errcode = '23514';
  end if;

  if abs(v_order.amount - coalesce(p_amount_total, -1)) > 0.01 then
    raise exception 'AMOUNT_MISMATCH' using errcode = '23514';
  end if;

  v_benefit := coalesce(v_order.product_code, 'full_report');
  if v_benefit not in ('full_report', 'synastry_report') then
    raise exception 'UNKNOWN_PRODUCT' using errcode = '23514';
  end if;

  update public.orders
     set status = 'paid',
         provider_order_id = p_provider_order_id,
         paid_at = now(),
         currency_display = coalesce(p_currency_display, v_order.currency),
         amount_tax = coalesce(p_amount_tax, 0)
   where id = p_order_id;

  if v_order.user_id is not null then
    insert into public.user_entitlements (user_id, benefit_code, status, granted_at)
      values (v_order.user_id, v_benefit, 'available', now())
      on conflict (user_id, benefit_code)
      do update set status = 'available', granted_at = now();

    if v_benefit = 'full_report' then
      update public.reports
         set locked_at = null
       where user_id = v_order.user_id
         and report_type = 'full'
         and locked_at is not null;
    end if;
  end if;

  return 'paid';
end;
$$;

revoke all on function public.fulfill_checkout(uuid, text, numeric, text, numeric) from public;
revoke execute on function public.fulfill_checkout(uuid, text, numeric, text, numeric) from anon, authenticated;
grant execute on function public.fulfill_checkout(uuid, text, numeric, text, numeric) to service_role;

create or replace function public.refund_checkout(
  p_provider_order_id text
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_benefit text;
begin
  select * into v_order from public.orders
   where provider_order_id = p_provider_order_id
   order by created_at desc
   limit 1
   for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND' using errcode = 'P0002';
  end if;

  if v_order.status = 'refunded' then
    return 'already_refunded';
  end if;

  v_benefit := coalesce(v_order.product_code, 'full_report');

  update public.orders
     set status = 'refunded', refunded_at = now()
   where id = v_order.id;

  if v_order.user_id is not null then
    update public.user_entitlements
       set status = 'revoked'
     where user_id = v_order.user_id
       and benefit_code = v_benefit
       and status = 'available';

    if v_benefit = 'full_report' then
      update public.reports
         set locked_at = coalesce(locked_at, now())
       where user_id = v_order.user_id
         and report_type = 'full'
         and status <> 'deleted'
         and locked_at is null;
    end if;
  end if;

  return 'refunded';
end;
$$;

revoke all on function public.refund_checkout(text) from public;
revoke execute on function public.refund_checkout(text) from anon, authenticated;
grant execute on function public.refund_checkout(text) to service_role;

-- ---------------------------------------------------------------------
-- 2. 恢复 006 的盘面函数（账户级 available 判定）
-- ---------------------------------------------------------------------
create or replace function public.get_report_chart(p_report_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_chart        jsonb;
  v_status       text;
  v_locked_at    timestamptz;
  v_profile_id   uuid;
  v_language     text;
  v_report_type  text;
  v_entitled     boolean;
  v_profile      jsonb;
begin
  if auth.uid() is null then
    return null;
  end if;

  select c.chart_data,
         r.status,
         r.locked_at,
         c.birth_profile_id,
         r.language,
         r.report_type
    into v_chart, v_status, v_locked_at, v_profile_id, v_language, v_report_type
    from public.reports r
    join public.charts c on c.id = r.chart_id
   where r.id = p_report_id
     and r.user_id = auth.uid();

  if v_chart is null then
    return null;
  end if;
  if v_status = 'deleted' or v_locked_at is not null then
    return null;
  end if;

  select jsonb_build_object(
           'label', bp.label,
           'birthDate', bp.birth_date,
           'birthTime', to_char(bp.birth_time, 'HH24:MI'),
           'timeKnown', bp.birth_time_known,
           'birthPlace', bp.birth_place,
           'timezone', bp.timezone
         )
    into v_profile
    from public.birth_profiles bp
   where bp.id = v_profile_id
     and bp.user_id = auth.uid();

  select exists (
           select 1
             from public.user_entitlements e
            where e.user_id = auth.uid()
              and e.benefit_code = 'full_report'
              and e.status = 'available'
         )
    into v_entitled;

  if v_entitled then
    return jsonb_build_object(
      'full', true,
      'chart', v_chart,
      'profile', v_profile,
      'language', v_language,
      'reportType', v_report_type
    );
  end if;

  return jsonb_build_object(
    'full', false,
    'chart', jsonb_build_object(
      'birthInfo', v_chart -> 'birthInfo',
      'lunarInfo', v_chart -> 'lunarInfo',
      'mingGongBranch', v_chart -> 'mingGongBranch',
      'shenGongBranch', v_chart -> 'shenGongBranch',
      'wuxingJu', v_chart -> 'wuxingJu',
      'wuxingJuName', v_chart -> 'wuxingJuName',
      'ziweiPos', v_chart -> 'ziweiPos',
      'mingZhu', v_chart -> 'mingZhu',
      'shenZhu', v_chart -> 'shenZhu',
      'yinYangGender', v_chart -> 'yinYangGender',
      'palaces', coalesce((
        select jsonb_agg(
                 jsonb_build_object(
                   'branch', p -> 'branch',
                   'stem', p -> 'stem',
                   'name', p -> 'name',
                   'isMingGong', p -> 'isMingGong',
                   'isShenGong', p -> 'isShenGong',
                   'isEmpty', p -> 'isEmpty',
                   'borrowedStars', p -> 'borrowedStars',
                   'stars', coalesce((
                     select jsonb_agg(jsonb_build_object('name', s -> 'name', 'type', s -> 'type'))
                       from jsonb_array_elements(coalesce(p -> 'stars', '[]'::jsonb)) s
                      where s ->> 'type' = 'major'
                   ), '[]'::jsonb)
                 )
               )
          from jsonb_array_elements(coalesce(v_chart -> 'palaces', '[]'::jsonb)) p
      ), '[]'::jsonb)
    ),
    'profile', v_profile,
    'language', v_language,
    'reportType', v_report_type
  );
end;
$$;

revoke all on function public.get_report_chart(uuid) from public;
grant execute on function public.get_report_chart(uuid) to authenticated, service_role;

-- ---------------------------------------------------------------------
-- 3. 恢复 003 的 create_full_report（17 参数，authenticated 可执行）
-- ---------------------------------------------------------------------
drop function if exists public.create_full_report(
  text, text, date, time, boolean, text, text, text, jsonb, jsonb,
  text, jsonb, text, text, text, text, text, uuid, uuid
);

create or replace function public.create_full_report(
  p_idempotency_key   text,
  p_profile_label     text,
  p_birth_date        date,
  p_birth_time        time,
  p_birth_time_known  boolean,
  p_birth_place       text,
  p_timezone          text,
  p_utc_offset        text,
  p_chart_preferences jsonb,
  p_chart_data        jsonb,
  p_language          text,
  p_content           jsonb,
  p_engine_name       text,
  p_engine_version    text,
  p_chart_rule_version text,
  p_ai_model          text,
  p_prompt_version    text
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user_id    uuid := auth.uid();
  v_ent_status text;
  v_report_id  uuid;
  v_report_type text;
  v_profile_id uuid;
  v_chart_id   uuid;
begin
  if v_user_id is null then
    raise exception 'AUTH_REQUIRED' using errcode = '42501';
  end if;
  if p_idempotency_key is null or length(p_idempotency_key) < 8 then
    raise exception 'INVALID_IDEMPOTENCY_KEY' using errcode = '22023';
  end if;
  if p_language not in ('zh', 'en', 'es', 'fr', 'de', 'ja') then
    raise exception 'INVALID_LANGUAGE' using errcode = '22023';
  end if;
  if p_content is null or jsonb_typeof(p_content) <> 'object'
     or p_chart_data is null or jsonb_typeof(p_chart_data) <> 'object' then
    raise exception 'INVALID_REPORT_CONTENT' using errcode = '22023';
  end if;
  if p_profile_label is null or length(trim(p_profile_label)) = 0
     or p_birth_place is null or length(trim(p_birth_place)) = 0
     or p_timezone is null or length(trim(p_timezone)) = 0 then
    raise exception 'INVALID_BIRTH_PROFILE' using errcode = '22023';
  end if;

  select j.report_id, r.report_type
    into v_report_id, v_report_type
  from public.generation_jobs j
  join public.reports r on r.id = j.report_id
  where j.user_id = v_user_id
    and j.idempotency_key = p_idempotency_key;
  if found then
    if v_report_type <> 'full' then
      raise exception 'IDEMPOTENCY_KEY_REUSED' using errcode = '23505';
    end if;
    return v_report_id;
  end if;

  select status into v_ent_status
  from public.user_entitlements
  where user_id = v_user_id
    and benefit_code = 'full_report'
  for update;
  if not found or v_ent_status <> 'available' then
    raise exception 'PAYMENT_REQUIRED' using errcode = '42501';
  end if;

  select j.report_id, r.report_type
    into v_report_id, v_report_type
  from public.generation_jobs j
  join public.reports r on r.id = j.report_id
  where j.user_id = v_user_id
    and j.idempotency_key = p_idempotency_key;
  if found then
    if v_report_type <> 'full' then
      raise exception 'IDEMPOTENCY_KEY_REUSED' using errcode = '23505';
    end if;
    return v_report_id;
  end if;

  insert into public.birth_profiles (
    user_id, label, birth_date, birth_time, birth_time_known,
    birth_place, timezone, utc_offset, chart_preferences
  ) values (
    v_user_id, trim(p_profile_label), p_birth_date,
    case when p_birth_time_known then p_birth_time else null end,
    p_birth_time_known, trim(p_birth_place), p_timezone,
    nullif(p_utc_offset, ''), coalesce(p_chart_preferences, '{}'::jsonb)
  ) returning id into v_profile_id;

  insert into public.charts (
    user_id, birth_profile_id, chart_data,
    engine_name, engine_version, chart_rule_version
  ) values (
    v_user_id, v_profile_id, p_chart_data,
    p_engine_name, p_engine_version, p_chart_rule_version
  ) returning id into v_chart_id;

  insert into public.reports (
    user_id, chart_id, report_type, language,
    content, status, ai_model, prompt_version
  ) values (
    v_user_id, v_chart_id, 'full', p_language,
    p_content, 'completed', p_ai_model, p_prompt_version
  ) returning id into v_report_id;

  insert into public.generation_jobs (
    user_id, report_id, idempotency_key, status, completed_at
  ) values (
    v_user_id, v_report_id, p_idempotency_key, 'succeeded', now()
  );

  return v_report_id;
end;
$$;

revoke all on function public.create_full_report(
  text, text, date, time, boolean, text, text, text, jsonb, jsonb,
  text, jsonb, text, text, text, text, text
) from public;
revoke execute on function public.create_full_report(
  text, text, date, time, boolean, text, text, text, jsonb, jsonb,
  text, jsonb, text, text, text, text, text
) from anon;
grant execute on function public.create_full_report(
  text, text, date, time, boolean, text, text, text, jsonb, jsonb,
  text, jsonb, text, text, text, text, text
) to authenticated, service_role;

-- ---------------------------------------------------------------------
-- 4. 删除 011 新增的订单字段与命盘级权益（数据不可恢复）
-- ---------------------------------------------------------------------
drop table if exists public.chart_entitlements;
alter table public.orders drop column if exists chart_id;

commit;

-- 人工排查（默认不执行）：011 期间被消耗的老额度
-- select o.id, o.user_id, o.paid_at, o.report_id
--   from public.orders o
--  where o.product_code = 'full_report' and o.status = 'paid';