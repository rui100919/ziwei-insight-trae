-- =====================================================================
-- 012 遗留额度桥接 + 并发下单兜底
--
-- 背景（011 已在生产执行后的补丁）：
--   1. 011 把新购买写进 chart_entitlements，但迁移前的「账户级 available」
--      没有对应的 pending 订单，下单去重与前端「已购」状态都不认它，
--      Legacy 用户会被引导再付一次（数据库层其实会放行）。这里把它桥接成
--      一条 chart_id 为空的「待绑定」命盘权益，与 011 的待绑定口径一致。
--   2. 下单是「先查后插」，并发点击可能建出两笔 pending 订单、各付一次款。
--      用部分唯一索引在数据库层兜住：同一用户同一命盘同时只能有一笔 pending。
--
-- 幂等：两段都可重复执行。回滚见 012_rollback_legacy_credit.sql。
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Legacy 账户级可用额度 → 一条「待绑定」的命盘权益
--    （用户已有待绑定行时不重复插入，避免一笔额度被算成两次）
-- ---------------------------------------------------------------------
insert into public.chart_entitlements (user_id, order_id, granted_at)
select e.user_id, null, coalesce(e.granted_at, now())
  from public.user_entitlements e
 where e.benefit_code = 'full_report'
   and e.status = 'available'
   and not exists (
     select 1
       from public.chart_entitlements ce
      where ce.user_id = e.user_id
        and ce.chart_id is null
        and ce.revoked_at is null
   );

comment on table public.chart_entitlements is
  '命盘级永久权益：chart_id 为空=已付款未绑定；revoked_at 非空=退款收回。由支付/生成函数写入，前端只读自己的行。';

-- ---------------------------------------------------------------------
-- 2. 并发下单兜底：同一用户同一命盘只允许一笔 pending 完整报告订单
--    历史 pending 订单 chart_id 均为空，不受该索引约束。
-- ---------------------------------------------------------------------
create unique index if not exists orders_pending_chart_uidx
  on public.orders (user_id, chart_id)
  where status = 'pending'
    and product_code = 'full_report'
    and chart_id is not null;

commit;