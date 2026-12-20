-- =====================================================================
-- 013_synastry_entitlement_fk.sql — 修复合盘付款后生成报告失败
-- 适用项目：ziwei-insight
--
-- 问题：009 里的 create_synastry_report 把 user_entitlements.consumed_report_id
--   写成 synastry_reports.id，但该列外键指向 public.reports(id)
--   （schema.sql：consumed_report_id references public.reports (id)），
--   因此付款成功后调用该 RPC 必然报
--   user_entitlements_consumed_report_id_fkey 违约 → /api/synastry/full 500。
--
-- 修法：只标记 consumed 与 consumed_at，不再写 consumed_report_id。
--   全站代码没有任何地方读取该列（仅 reports 流程写入），
--   合盘报告 id 由 RPC 返回给调用方，无需回填。
--   不改外键、不改表结构，避免影响已上线的 free_basic_reading 流程。
-- =====================================================================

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

  -- consumed_report_id 的外键只指向 public.reports，合盘报告在 synastry_reports 里，
  -- 因此这里不写该列（写入会违约）。
  update public.user_entitlements
     set status = 'consumed',
         consumed_at = now()
   where user_id = auth.uid()
     and benefit_code = 'synastry_report'
     and status = 'available';

  return v_id;
end;
$$;

revoke all on function public.create_synastry_report(text, text, text, text, jsonb) from public, anon;
grant execute on function public.create_synastry_report(text, text, text, text, jsonb) to authenticated;
