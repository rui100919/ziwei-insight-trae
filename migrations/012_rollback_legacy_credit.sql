-- =====================================================================
-- 012 回滚：撤掉并发下单唯一索引，并清掉「遗留额度桥接」行
--
-- 只删 order_id 为空、未绑定、且对应用户仍有账户级 available 的桥接行，
-- 已绑定的命盘权益与真实订单产生的行一律不动。
-- =====================================================================

begin;

drop index if exists public.orders_pending_chart_uidx;

delete from public.chart_entitlements ce
 where ce.order_id is null
   and ce.chart_id is null
   and ce.bound_at is null
   and exists (
     select 1
       from public.user_entitlements e
      where e.user_id = ce.user_id
        and e.benefit_code = 'full_report'
        and e.status = 'available'
   );

commit;