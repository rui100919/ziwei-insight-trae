-- =====================================================================
-- 011 以 chart_id 为核心的单命盘永久解锁
--
-- 目标（商业规则）：
--   $9.99 一次性付款 = 永久解锁「这一张命盘」，不含账户内其他命盘；
--   权益绑定账户 + 命盘；不消耗免费基础解读额度；无订阅。
--
-- 011 之前的问题：
--   1. user_entitlements 只有 (user_id, benefit_code)，是账户级额度。
--      一次购买后，账户里任何一份基础报告都能看到完整盘面；
--      换成账号内另一个人，只要额度还是 available 也能免费生成。
--   2. create_full_report 可被 authenticated 直接调用，函数内只检查
--      full_report=available 而不消费，调用方（API）才扣额度 →
--      绕过 API 反复调用即可无限生成完整报告。
--   3. 「基础报告升级完整版」每次都新建 birth_profile + chart + report，
--      同一份报告升级两次会得到两份完整报告（重复生成）。
--   4. 退款回收的是账户级额度并锁定该用户全部完整报告，
--      与「只影响对应命盘」不符。
--   5. 付费后再看自己的报告：额度被置 consumed 后 unlocked=false，
--      前端以为没买过，引导再次购买（重复收费）。
--
-- 011 的口径：
--   * 新表 chart_entitlements：一条记录 = 一张已购命盘的永久权益。
--     - chart_id 为空 = 已付款但尚未绑定命盘（样品页先买后录出生资料）；
--     - revoked_at 非空 = 该订单已退款，对应命盘收回权益。
--   * 授权只看「这份报告自己的 chart_id」是否有有效权益；
--     账户级 available 额度不再解锁任何命盘的盘面（只用于一次性绑定）。
--   * 生成完整报告在数据库内完成「校验 + 绑定 + 落库」，并发/重放安全；
--     已绑定过的命盘重复生成不再收费、不再新建命盘。
--   * 退款只撤销该订单绑定的那张命盘，并只锁定该命盘的完整报告。
--   * Legacy：迁移前已存在的 user_entitlements 原样保留；
--     已有完整报告继续可读；available 额度仍可绑定一次命盘。
--
-- 部署顺序：先执行本迁移，再部署配套的应用代码（create_full_report 签名变更）。
-- 回滚：migrations/011_rollback_chart_entitlements.sql
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. 订单补 chart_id：下单时就能确定「这次买的是哪张盘」
-- ---------------------------------------------------------------------
alter table public.orders
  add column if not exists chart_id uuid
  references public.charts (id) on delete set null;

comment on column public.orders.chart_id is
  '本次购买解锁的命盘；空表示先付款后建盘（样品页流程），权益待绑定。';

create index if not exists orders_chart_idx on public.orders (chart_id);

-- 老订单：report_id 指向的报告已经能确定命盘，回填以便退款按命盘生效。
update public.orders o
   set chart_id = r.chart_id
  from public.reports r
 where o.report_id = r.id
   and o.chart_id is null;

-- ---------------------------------------------------------------------
-- 2. 命盘级永久权益
-- ---------------------------------------------------------------------
create table if not exists public.chart_entitlements (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  chart_id       uuid references public.charts (id) on delete cascade,
  order_id       uuid references public.orders (id) on delete set null,
  full_report_id uuid references public.reports (id) on delete set null,
  granted_at     timestamptz not null default now(),
  bound_at       timestamptz,
  revoked_at     timestamptz
);

comment on table public.chart_entitlements is
  '命盘级永久权益：chart_id 为空=已付款未绑定；revoked_at 非空=退款收回。由支付/生成函数写入，前端只读自己的行。';

-- 同一张命盘同时只能有一条有效权益；历史退款记录保留，不与新权益冲突。
create unique index if not exists chart_entitlements_chart_active_uidx
  on public.chart_entitlements (chart_id)
  where chart_id is not null and revoked_at is null;

create index if not exists chart_entitlements_user_idx
  on public.chart_entitlements (user_id);
create index if not exists chart_entitlements_order_idx
  on public.chart_entitlements (order_id);

alter table public.chart_entitlements enable row level security;

drop policy if exists chart_entitlements_select_own on public.chart_entitlements;
create policy chart_entitlements_select_own on public.chart_entitlements
  for select to authenticated
  using (auth.uid() = user_id);

-- 写入只允许 service_role（支付回调 / 生成函数内部），前端不可改。
revoke all on public.chart_entitlements from anon, authenticated;
grant select on public.chart_entitlements to authenticated;
grant all on public.chart_entitlements to service_role;

-- 迁移前置回填：
-- 2.1 已付款且能定位命盘的订单 → 视为该命盘已购（退款从此按命盘生效）。
insert into public.chart_entitlements (user_id, chart_id, order_id, granted_at, bound_at)
select o.user_id, o.chart_id, o.id, coalesce(o.paid_at, o.created_at), coalesce(o.paid_at, o.created_at)
  from public.orders o
 where o.product_code = 'full_report'
   and o.status = 'paid'
   and o.user_id is not null
   and o.chart_id is not null
on conflict do nothing;

-- 2.2 已存在的完整报告 → 补一条该命盘的永久权益（老用户已买的东西保持可读）。
--     已退款的订单对应的命盘不补：避免把「退款收回」的东西重新送回去。
--     同时要求该用户至少有一笔已付款的完整报告订单：历史上通过直接调 RPC
--     绕过付费生成的报告不在此回填范围内（012 会再做一次幂等校验）。
insert into public.chart_entitlements (user_id, chart_id, full_report_id, granted_at, bound_at)
select r.user_id, r.chart_id, r.id, r.created_at, r.created_at
  from public.reports r
 where r.report_type = 'full'
   and r.status = 'completed'
   and r.locked_at is null
   and not exists (
     select 1 from public.orders o
      where o.chart_id = r.chart_id
        and o.status = 'refunded'
   )
   and exists (
     select 1 from public.orders o
      where o.user_id = r.user_id
        and o.product_code = 'full_report'
        and o.status = 'paid'
   )
on conflict do nothing;

-- ---------------------------------------------------------------------
-- 3. 发货：按订单绑定的命盘发权益
--    chart_id 为空（样品页先买后建盘）时保留账户级可用额度作为「待绑定」凭证，
--    由 create_full_report 绑定一次后转为命盘级权益。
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
    if v_benefit = 'full_report' then
      if v_order.chart_id is not null then
        -- 一次性付款 = 永久解锁这一张命盘。
        insert into public.chart_entitlements (user_id, chart_id, order_id, granted_at, bound_at)
          values (v_order.user_id, v_order.chart_id, v_order.id, now(), now())
          on conflict do nothing;

        -- 之前退款关闭的、属于这张命盘的完整报告，重新购买后恢复可读。
        update public.reports
           set locked_at = null
         where chart_id = v_order.chart_id
           and report_type = 'full'
           and locked_at is not null;
      else
        -- 先付款、后录出生资料：记一条「待绑定」的命盘权益（退款靠 order_id
        -- 还能找回最终命盘），同时保留账户级 available 让前端识别「已购买、待生成」。
        insert into public.chart_entitlements (user_id, order_id, granted_at)
          values (v_order.user_id, v_order.id, now());

        insert into public.user_entitlements (user_id, benefit_code, status, granted_at)
          values (v_order.user_id, 'full_report', 'available', now())
          on conflict (user_id, benefit_code)
          do update set status = 'available', granted_at = now();
      end if;
    else
      insert into public.user_entitlements (user_id, benefit_code, status, granted_at)
        values (v_order.user_id, v_benefit, 'available', now())
        on conflict (user_id, benefit_code)
        do update set status = 'available', granted_at = now();
    end if;
  end if;

  return 'paid';
end;
$$;

revoke all on function public.fulfill_checkout(uuid, text, numeric, text, numeric) from public;
revoke execute on function public.fulfill_checkout(uuid, text, numeric, text, numeric) from anon, authenticated;
grant execute on function public.fulfill_checkout(uuid, text, numeric, text, numeric) to service_role;

-- ---------------------------------------------------------------------
-- 4. 退款：只撤销这张订单对应的命盘，只锁定该命盘的完整报告
-- ---------------------------------------------------------------------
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
    if v_benefit = 'full_report' then
      -- 撤销这张订单授予的权益（含已绑定到某张命盘的那条）。
      update public.chart_entitlements
         set revoked_at = now()
       where order_id = v_order.id
         and revoked_at is null;

      -- 只关闭该订单命盘下的完整报告，其他命盘不受影响。
      update public.reports r
         set locked_at = coalesce(r.locked_at, now())
       where r.report_type = 'full'
         and r.status <> 'deleted'
         and r.locked_at is null
         and r.chart_id in (
           select ce.chart_id
             from public.chart_entitlements ce
            where ce.order_id = v_order.id
              and ce.chart_id is not null
         );

      -- 老订单（无法定位命盘）或「已付款未绑定」订单：回收这一次待绑定的额度。
      -- 账户级 available 没有 order_id，无法与订单一一对应，因此必须先核对：
      -- 只有确认该用户不存在其他仍然有效的购买（其他已付款订单、未撤销的命盘权益）
      -- 时，才撤销账户级额度；否则一笔退款会误伤同账户其他合法购买。
      if v_order.chart_id is null then
        if not exists (
             select 1
               from public.orders o
              where o.user_id = v_order.user_id
                and o.id <> v_order.id
                and o.product_code = 'full_report'
                and o.status = 'paid'
           )
           and not exists (
             select 1
               from public.chart_entitlements ce
              where ce.user_id = v_order.user_id
                and ce.revoked_at is null
           ) then
          update public.user_entitlements
             set status = 'revoked'
           where user_id = v_order.user_id
             and benefit_code = 'full_report'
             and status = 'available';
        end if;
      end if;
    else
      update public.user_entitlements
         set status = 'revoked'
       where user_id = v_order.user_id
         and benefit_code = v_benefit
         and status = 'available';
    end if;
  end if;

  return 'refunded';
end;
$$;

revoke all on function public.refund_checkout(text) from public;
revoke execute on function public.refund_checkout(text) from anon, authenticated;
grant execute on function public.refund_checkout(text) to service_role;

-- ---------------------------------------------------------------------
-- 5. 生成完整报告：数据库内一次性完成「授权 + 绑定 + 落库」
--
--    p_target_report_id 非空：把那份基础报告原地升级（不新建档案/命盘/报告），
--                            用于报告页「升级完整版」。
--    p_target_report_id 为空：为一个新的人建盘并生成，用于 /chart/new?full=1。
--    p_user_id 非空：以 service_role 调用时指定用户（auth.uid() 在 service_role
--                    下为空）；同时撤销 authenticated 的执行权，堵住 RPC 绕过。
-- ---------------------------------------------------------------------
drop function if exists public.create_full_report(
  text, text, date, time, boolean, text, text, text, jsonb, jsonb,
  text, jsonb, text, text, text, text, text
);

create or replace function public.create_full_report(
  p_idempotency_key    text,
  p_profile_label      text,
  p_birth_date         date,
  p_birth_time         time,
  p_birth_time_known   boolean,
  p_birth_place        text,
  p_timezone           text,
  p_utc_offset         text,
  p_chart_preferences  jsonb,
  p_chart_data         jsonb,
  p_language           text,
  p_content            jsonb,
  p_engine_name        text,
  p_engine_version     text,
  p_chart_rule_version text,
  p_ai_model           text,
  p_prompt_version     text,
  p_target_report_id   uuid default null,
  p_user_id            uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user_id    uuid := coalesce(p_user_id, auth.uid());
  v_report_id  uuid;
  v_report_type text;
  v_chart_id   uuid;
  v_profile_id uuid;
  v_ent_status text;
  v_entitled   boolean := false;
  v_bound_id   uuid;
begin
  if v_user_id is null then
    raise exception 'AUTH_REQUIRED' using errcode = '42501';
  end if;
  -- 以登录用户身份调用时不允许冒用他人 id。
  if p_user_id is not null and auth.uid() is not null and p_user_id <> auth.uid() then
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

  -- 幂等：同一请求键直接返回已生成的完整报告，不重复建盘、不重复扣费。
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

  -- 定位目标报告：原地升级，命盘复用，避免重复生成。
  if p_target_report_id is not null then
    select r.id, r.chart_id, r.report_type
      into v_report_id, v_chart_id, v_report_type
    from public.reports r
    where r.id = p_target_report_id
      and r.user_id = v_user_id
    for update;
    if not found then
      raise exception 'REPORT_NOT_FOUND' using errcode = 'P0002';
    end if;
    if v_report_type = 'full' then
      return v_report_id;
    end if;
  end if;

  -- 授权：只认这张命盘自己的永久权益（或已付款未绑定的那一次）。
  if v_chart_id is not null then
    select exists (
             select 1
               from public.chart_entitlements ce
              where ce.chart_id = v_chart_id
                and ce.user_id = v_user_id
                and ce.revoked_at is null
           )
      into v_entitled;
  end if;

  if not v_entitled then
    select ce.id into v_bound_id
      from public.chart_entitlements ce
     where ce.user_id = v_user_id
       and ce.chart_id is null
       and ce.revoked_at is null
     order by ce.granted_at
     limit 1
     for update;

    if v_bound_id is null then
      -- Legacy：迁移前发放的账户级可用额度，允许绑定一次。
      select status into v_ent_status
        from public.user_entitlements
       where user_id = v_user_id
         and benefit_code = 'full_report'
       for update;
      if not found or v_ent_status <> 'available' then
        raise exception 'PAYMENT_REQUIRED' using errcode = '42501';
      end if;
    end if;
  end if;

  if p_target_report_id is not null then
    update public.reports
       set report_type = 'full',
           content = p_content,
           status = 'completed',
           language = p_language,
           ai_model = p_ai_model,
           prompt_version = p_prompt_version,
           locked_at = null
     where id = v_report_id
       and user_id = v_user_id;

    insert into public.generation_jobs (
      user_id, report_id, idempotency_key, status, completed_at
    ) values (
      v_user_id, v_report_id, p_idempotency_key, 'succeeded', now()
    );
  else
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
  end if;

  -- 绑定权益：这次生成落到哪张命盘，就永久解锁哪张命盘。
  if v_chart_id is not null and not v_entitled then
    if v_bound_id is not null then
      -- 保留 order_id，退款时才能顺着订单找到这张命盘。
      update public.chart_entitlements
         set chart_id = v_chart_id,
             full_report_id = v_report_id,
             bound_at = now()
       where id = v_bound_id
         and chart_id is null
         and revoked_at is null;
      if not found then
        raise exception 'PAYMENT_REQUIRED' using errcode = '42501';
      end if;

      -- 同一笔付款只允许绑定一次：账户级「待生成」标记一并消费。
      update public.user_entitlements
         set status = 'consumed',
             consumed_at = now(),
             consumed_report_id = v_report_id
       where user_id = v_user_id
         and benefit_code = 'full_report'
         and status = 'available';
    else
      insert into public.chart_entitlements (
        user_id, chart_id, full_report_id, granted_at, bound_at
      ) values (
        v_user_id, v_chart_id, v_report_id, now(), now()
      );
      update public.user_entitlements
         set status = 'consumed',
             consumed_at = now(),
             consumed_report_id = v_report_id
       where user_id = v_user_id
         and benefit_code = 'full_report'
         and status = 'available';
    end if;
  elsif v_chart_id is not null then
    update public.chart_entitlements
       set full_report_id = coalesce(full_report_id, v_report_id)
     where chart_id = v_chart_id
       and user_id = v_user_id
       and revoked_at is null;
  end if;

  return v_report_id;
end;
$$;

comment on function public.create_full_report(
  text, text, date, time, boolean, text, text, text, jsonb, jsonb,
  text, jsonb, text, text, text, text, text, uuid, uuid
) is '按命盘权益授权并生成/升级完整报告；授权、绑定、落库在同一事务内完成，按 idempotency_key 幂等。仅 service_role 可执行。';

revoke all on function public.create_full_report(
  text, text, date, time, boolean, text, text, text, jsonb, jsonb,
  text, jsonb, text, text, text, text, text, uuid, uuid
) from public;
revoke execute on function public.create_full_report(
  text, text, date, time, boolean, text, text, text, jsonb, jsonb,
  text, jsonb, text, text, text, text, text, uuid, uuid
) from anon, authenticated;
grant execute on function public.create_full_report(
  text, text, date, time, boolean, text, text, text, jsonb, jsonb,
  text, jsonb, text, text, text, text, text, uuid, uuid
) to service_role;

-- ---------------------------------------------------------------------
-- 6. 盘面读取：按该报告自己的命盘判断，而不是账户级额度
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
  v_chart_id     uuid;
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
         r.report_type,
         r.chart_id
    into v_chart, v_status, v_locked_at, v_profile_id, v_language, v_report_type, v_chart_id
    from public.reports r
    join public.charts c on c.id = r.chart_id
   where r.id = p_report_id
     and r.user_id = auth.uid();

  -- 不存在 / 已删除 / 订单退款关闭：一律当作不可见。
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

  -- 完整盘面：这张命盘已买断（永久），或这份报告本身就是已生成的完整报告。
  select (v_report_type = 'full') or exists (
           select 1
             from public.chart_entitlements ce
            where ce.chart_id = v_chart_id
              and ce.user_id = auth.uid()
              and ce.revoked_at is null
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

  -- 预览：十二宫骨架 + 命宫/身宫标记 + 主星名。
  -- 去掉：辅星/煞星、亮度、四化、大限年龄段、当前大限、长生/博士十二神、
  --       十二宫大限表、当前虚岁。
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

comment on function public.get_report_chart(uuid) is
  '按报告自己的命盘权益返回盘面：已买断该命盘或已是完整报告返回完整盘面，否则返回预览盘面。';

commit;