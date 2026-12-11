-- 合盘商品接入（$14.99）与权益按商品发放
--
-- 关键：权益发放写在数据库函数里（fulfill_checkout 原本硬编码 full_report），
-- 只改代码不改函数会导致 $14.99 订单解锁错误的商品。此迁移让发货/退款都读 orders.product_code。

-- 1. 订单增加商品标识（存量订单自动归为 full_report）
alter table public.orders
  add column if not exists product_code text not null default 'full_report';

alter table public.orders
  drop constraint if exists orders_product_code_check;

alter table public.orders
  add constraint orders_product_code_check
  check (product_code in ('full_report', 'synastry_report'));

-- 1.1 权益码放开：001 里的 check 只允许 free_basic_reading / full_report，
-- 不放开会话在插入 synastry_report 权益时直接违反约束，导致已付款的订单发货失败。
alter table public.user_entitlements
  drop constraint if exists user_entitlements_benefit_code_check;

alter table public.user_entitlements
  add constraint user_entitlements_benefit_code_check
  check (benefit_code in ('free_basic_reading', 'full_report', 'synastry_report'));

-- 2. 发货：按订单商品发对应权益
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

    -- 仅单盘报告有「退款锁定 → 重购解锁」的既有行为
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
grant execute on function public.fulfill_checkout(uuid, text, numeric, text, numeric) to service_role;

-- 3. 退款：回收对应商品的权益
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

-- 4. 合盘报告表：只存结论与哈希，不存任何一方出生资料
create table if not exists public.synastry_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pair_label text,
  language text not null,
  fact_hash_a text not null,
  fact_hash_b text not null,
  content jsonb not null,
  created_at timestamptz not null default now(),
  unique (user_id, language, fact_hash_a, fact_hash_b)
);

alter table public.synastry_reports enable row level security;

drop policy if exists synastry_reports_select_own on public.synastry_reports;
create policy synastry_reports_select_own on public.synastry_reports
  for select using (auth.uid() = user_id);

-- 5. 写入走 RPC：服务端再校验一次权益，客户端无法绕过
create or replace function public.create_synastry_report(
  p_pair_label text,
  p_language   text,
  p_hash_a     text,
  p_hash_b     text,
  p_content    jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'NEED_LOGIN' using errcode = '28000';
  end if;

  if not exists (
    select 1 from public.user_entitlements
    where user_id = auth.uid()
      and benefit_code = 'synastry_report'
      and status in ('available', 'consumed')
  ) then
    raise exception 'PAYMENT_REQUIRED' using errcode = 'P0001';
  end if;

  insert into public.synastry_reports (user_id, pair_label, language, fact_hash_a, fact_hash_b, content)
  values (auth.uid(), p_pair_label, p_language, p_hash_a, p_hash_b, p_content)
  on conflict (user_id, language, fact_hash_a, fact_hash_b)
  do update set pair_label = excluded.pair_label
  returning id into v_id;

  update public.user_entitlements
     set status = 'consumed',
         consumed_at = now(),
         consumed_report_id = v_id
   where user_id = auth.uid()
     and benefit_code = 'synastry_report'
     and status = 'available';

  return v_id;
end;
$$;

revoke all on function public.create_synastry_report(text, text, text, text, jsonb) from public, anon;
grant execute on function public.create_synastry_report(text, text, text, text, jsonb) to authenticated;