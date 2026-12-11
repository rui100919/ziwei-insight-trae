-- 合盘分享链接（方案 1：服务端 token，30 天过期）
--
-- 隐私约定：
--   1. 只存「结论文本 + 出生资料哈希」，不存任何一方的出生日期、时间、地点；
--   2. 对方（B）的出生资料永不写入本表；
--   3. 表不开放任何 RLS policy，仅 service_role 可读写，前端无法直接查询。

create table if not exists public.synastry_shares (
  id uuid primary key default gen_random_uuid(),
  token text unique not null,
  lang text not null,
  fact_hash text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '30 days'
);

alter table public.synastry_shares enable row level security;

create index if not exists synastry_shares_expires_idx on public.synastry_shares (expires_at);

-- 过期清理（可在 Supabase 定时任务里执行；不建常驻进程）
-- delete from public.synastry_shares where expires_at < now();