import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { FX_FEE_POLICY, matchesDodoAmount } from '../lib/dodo-amount';

/**
 * 011 单命盘永久解锁的数据库层验收（本地临时 Postgres，不连接生产库）。
 *
 * 覆盖用户要求的商业规则：
 *   1. 买 A 只能看 A 的完整盘面，同账户未购买的 B 仍是预览盘；
 *   2. 买 A 不能升级 B（换 key 直接调 RPC 也不行）；
 *   3. authenticated 不能直接执行 create_full_report / 写 chart_entitlements；
 *   4. 同一份报告重复升级不会新建命盘/报告（修重复生成）；
 *   5. 已买断的命盘重复生成不再扣费（修重复收费）；
 *   6. 退款只撤销该订单对应的命盘并只锁该命盘的报告；
 *   7. 先付款后建盘（样品页）在生成时绑定一次，退款仍能顺着订单找到命盘；
 *   8. Legacy 账户级 available 额度仍可绑定一次，已有完整报告保持可读；
 *   9. 011 回滚脚本可执行且恢复到旧口径。
 */

const U_BUYER = 'aaaaaaaa-0000-4000-8000-000000000001';
const U_OTHER = 'aaaaaaaa-0000-4000-8000-000000000002';
const U_SAMPLE = 'aaaaaaaa-0000-4000-8000-000000000003';
const U_LEGACY = 'aaaaaaaa-0000-4000-8000-000000000004';

const SCHEMA = readFileSync('schema.sql', 'utf8');
const MIGRATIONS = [
  '001_payments.sql',
  '002_full_report.sql',
  '003_multilingual.sql',
  '004_refund_lock.sql',
  '005_reports_list.sql',
  '006_chart_paywall.sql',
  '007_chart_rls_lockdown.sql',
  '008_synastry_shares.sql',
  '009_synastry_payment.sql',
  '010_revoke_payment_rpc.sql',
  '011_chart_entitlements.sql',
];
const ROLLBACK = readFileSync('migrations/011_rollback_chart_entitlements.sql', 'utf8');

const SUPABASE_STUBS = `
create schema if not exists auth;
create table if not exists auth.users (
  id uuid primary key,
  email text,
  email_confirmed_at timestamptz,
  phone text,
  phone_confirmed_at timestamptz,
  raw_user_meta_data jsonb default '{}'::jsonb
);
create or replace function auth.uid() returns uuid
language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
do $$ begin create role anon nologin; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated nologin; exception when duplicate_object then null; end $$;
do $$ begin create role service_role nologin; exception when duplicate_object then null; end $$;
grant usage on schema auth to anon, authenticated, service_role;
`;

/** 完整假命盘：结构对齐排盘引擎实际输出，含大限/四化等付费字段。 */
function makeChart() {
  const names = ['命宫', '兄弟', '夫妻', '子女', '财帛', '疾厄', '迁移', '仆役', '官禄', '田宅', '福德', '父母'];
  return {
    birthInfo: { year: 1990, month: 6, day: 15, hour: 14, gender: 'female', city: '上海' },
    lunarInfo: { lunarYear: 1990, lunarMonth: 5, lunarDay: 23 },
    mingGongBranch: 0,
    shenGongBranch: 6,
    wuxingJu: 3,
    wuxingJuName: '水二局',
    ziweiPos: 0,
    mingZhu: '贪狼',
    shenZhu: '天相',
    yinYangGender: '阴女',
    currentAge: 37,
    currentDaXianIndex: 3,
    daXians: names.map((name, i) => ({ label: `${5 + i * 10}–${14 + i * 10} 岁 · ${name}`, text: 'x' })),
    palaces: names.map((name, i) => ({
      branch: i,
      stem: i % 10,
      name,
      isMingGong: i === 0,
      isShenGong: i === 6,
      isCurrentDaXian: i === 3,
      isEmpty: false,
      changsheng12: '长生',
      boshi12: '博士',
      oppositeBranch: (i + 6) % 12,
      borrowedStars: i === 5 ? ['天机'] : [],
      daXianAge: [5 + i * 10, 14 + i * 10],
      stars: [
        { name: '紫微', type: 'major', brightnessRaw: '庙', ...(i === 0 ? { siHua: '禄' } : {}) },
        { name: '左辅', type: 'lucky', brightnessRaw: '得' },
        { name: '擎羊', type: 'sha' },
      ],
    })),
  };
}

type Person = { profile: string; chart: string; report: string };

async function boot() {
  const db = new PGlite();
  await db.exec(SUPABASE_STUBS);
  await db.exec(SCHEMA);
  for (const file of MIGRATIONS) await db.exec(readFileSync(`migrations/${file}`, 'utf8'));
  await db.exec(`
insert into auth.users (id, email) values
  ('${U_BUYER}', 'buyer@example.com'),
  ('${U_OTHER}', 'other@example.com'),
  ('${U_SAMPLE}', 'sample@example.com'),
  ('${U_LEGACY}', 'legacy@example.com');
`);
  const buyerA = await seedReport(db, U_BUYER, '本人');
  const buyerB = await seedReport(db, U_BUYER, '家人');
  const other = await seedReport(db, U_OTHER, '别人');
  const legacy = await seedReport(db, U_LEGACY, '老用户');
  return { db, buyerA, buyerB, other, legacy };
}

async function seedReport(db: PGlite, uid: string, label: string): Promise<Person> {
  const ids = { profile: randomUUID(), chart: randomUUID(), report: randomUUID() };
  await db.query(
    `insert into public.birth_profiles (id, user_id, label, birth_date, birth_time, birth_place, timezone)
     values ($1, $2, $3, '1990-06-15', '14:30', '上海', 'Asia/Shanghai')`,
    [ids.profile, uid, label],
  );
  await db.query(
    `insert into public.charts (id, user_id, birth_profile_id, chart_data, engine_name, engine_version, chart_rule_version)
     values ($1, $2, $3, $4::jsonb, 'ziwei', '1', '1')`,
    [ids.chart, uid, ids.profile, JSON.stringify(makeChart())],
  );
  await db.query(
    `insert into public.reports (id, user_id, chart_id, report_type, language, content, status)
     values ($1, $2, $3, 'basic', 'zh', '{"overview":"basic"}'::jsonb, 'completed')`,
    [ids.report, uid, ids.chart],
  );
  return ids;
}

/** 建一笔待支付订单；chart 为空表示「样品页先付款、后建盘」。 */
async function seedOrder(db: PGlite, opts: {
  userId: string; chartId?: string | null; reportId?: string | null; amount?: number;
}): Promise<string> {
  await asAdmin(db);
  const id = randomUUID();
  await db.query(
    `insert into public.orders (id, user_id, report_id, chart_id, amount, currency, payment_provider, status, product_code)
     values ($1, $2, $3, $4, $5, 'USD', 'dodo', 'pending', 'full_report')`,
    [id, opts.userId, opts.reportId ?? null, opts.chartId ?? null, opts.amount ?? 9.99],
  );
  return id;
}

async function asRole(db: PGlite, role: 'authenticated' | 'anon' | 'service_role', uid = '') {
  await db.exec(`reset role`);
  await db.exec(`select set_config('request.jwt.claim.sub', '${uid}', false)`);
  await db.exec(`set role ${role}`);
}

async function asAdmin(db: PGlite) {
  await db.exec(`reset role`);
  await db.exec(`select set_config('request.jwt.claim.sub', '', false)`);
}

async function fulfill(db: PGlite, orderId: string, paymentId: string, tax = 0) {
  await asRole(db, 'service_role');
  const res = await db.query<{ status: string }>(
    `select public.fulfill_checkout($1::uuid, $2::text, $3::numeric, $4::text, $5::numeric) as status`,
    [orderId, paymentId, 9.99, 'USD', tax],
  );
  return res.rows[0].status;
}

async function refund(db: PGlite, paymentId: string) {
  await asRole(db, 'service_role');
  const res = await db.query<{ status: string }>(
    `select public.refund_checkout($1::text) as status`,
    [paymentId],
  );
  return res.rows[0].status;
}

/** 以 service_role 调生成函数（011 起只有 service_role 可执行）。 */
async function createFull(db: PGlite, opts: {
  userId: string;
  key: string;
  targetReportId?: string | null;
}): Promise<string> {
  await asRole(db, 'service_role');
  const res = await db.query<{ id: string }>(
    `select public.create_full_report(
       $1::text, $2::text, $3::date, $4::time, $5::boolean,
       $6::text, $7::text, $8::text, $9::jsonb,
       $10::jsonb, $11::text, $12::jsonb,
       'ziwei', '1', '1', 'local-template', 'v1',
       $13::uuid, $14::uuid
     ) as id`,
    [
      opts.key, '样例', '1990-06-15', '14:30', true, '上海', 'Asia/Shanghai', null, '{}',
      JSON.stringify(makeChart()), 'zh', '{"overview":"full"}',
      opts.targetReportId ?? null, opts.userId,
    ],
  );
  return res.rows[0].id;
}

async function chartView(db: PGlite, uid: string, reportId: string) {
  await asRole(db, 'authenticated', uid);
  const res = await db.query<{ payload: Record<string, any> | null }>(
    `select public.get_report_chart($1::uuid) as payload`,
    [reportId],
  );
  return res.rows[0].payload;
}

async function count(db: PGlite, sql: string, params: unknown[] = []) {
  await asAdmin(db);
  const res = await db.query<Record<string, unknown>>(sql, params);
  return res.rows.length ? Number(Object.values(res.rows[0])[0]) : 0;
}

test('011：买 A 只解锁 A，同账户未购买的 B 仍是预览盘', async () => {
  const { db, buyerA, buyerB } = await boot();
  const order = await seedOrder(db, { userId: U_BUYER, chartId: buyerA.chart, reportId: buyerA.report });
  assert.equal(await fulfill(db, order, 'pay_A'), 'paid');

  const a = await chartView(db, U_BUYER, buyerA.report);
  assert.equal(a?.full, true, '已购买的命盘应返回完整盘面');
  assert.equal((a?.chart as any).daXians.length, 12);

  const b = await chartView(db, U_BUYER, buyerB.report);
  assert.equal(b?.full, false, '同账户未购买的命盘不应被解锁');
  assert.equal((b?.chart as any).daXians, undefined);
  await db.close();
});

test('011：买 A 不能升级 B（换幂等键直接调 RPC 也被拒）', async () => {
  const { db, buyerA, buyerB } = await boot();
  const order = await seedOrder(db, { userId: U_BUYER, chartId: buyerA.chart, reportId: buyerA.report });
  await fulfill(db, order, 'pay_A');

  await assert.rejects(
    () => createFull(db, { userId: U_BUYER, key: `upgrade-${buyerB.report}`, targetReportId: buyerB.report }),
    /PAYMENT_REQUIRED/,
  );
  // B 没有被改写
  await asAdmin(db);
  const b = await db.query<{ report_type: string }>(`select report_type from public.reports where id = $1`, [buyerB.report]);
  assert.equal(b.rows[0].report_type, 'basic');
  await db.close();
});

test('011：authenticated 不能再直接执行生成 RPC，也不能写权益表', async () => {
  const { db, buyerB } = await boot();
  await asRole(db, 'authenticated', U_BUYER);
  await assert.rejects(
    () => db.query(
      `select public.create_full_report(
         'bypass-key-001', '样例', '1990-06-15'::date, '14:30'::time, true,
         '上海', 'Asia/Shanghai', null, '{}'::jsonb, '{}'::jsonb, 'zh', '{}'::jsonb,
         'ziwei', '1', '1', 'local-template', 'v1', $1::uuid, $2::uuid
       )`,
      [buyerB.report, U_BUYER],
    ),
    /permission denied/i,
  );
  await assert.rejects(
    () => db.query(
      `insert into public.chart_entitlements (user_id, chart_id) values ($1, $2)`,
      [U_BUYER, buyerB.chart],
    ),
    /permission denied/i,
  );
  await db.close();
});

test('011：报告升级原地完成，不新建命盘/报告；重复调用幂等', async () => {
  const { db, buyerA } = await boot();
  const order = await seedOrder(db, { userId: U_BUYER, chartId: buyerA.chart, reportId: buyerA.report });
  await fulfill(db, order, 'pay_A');

  const before = await count(db, `select count(*) from public.charts where user_id = $1`, [U_BUYER]);
  const id1 = await createFull(db, { userId: U_BUYER, key: `upgrade-${buyerA.report}`, targetReportId: buyerA.report });
  assert.equal(id1, buyerA.report, '升级应复用原报告 id');

  await asAdmin(db);
  assert.equal(await count(db, `select count(*) from public.charts where user_id = $1`, [U_BUYER]), before);
  const row = await db.query<{ report_type: string; status: string }>(
    `select report_type, status from public.reports where id = $1`, [buyerA.report],
  );
  assert.equal(row.rows[0].report_type, 'full');
  assert.equal(row.rows[0].status, 'completed');

  // 换一个幂等键再来一次（模拟绕过/重试）：命盘与报告数量都不变。
  const id2 = await createFull(db, { userId: U_BUYER, key: 'upgrade-retry-0001', targetReportId: buyerA.report });
  assert.equal(id2, buyerA.report);
  await asAdmin(db);
  assert.equal(await count(db, `select count(*) from public.charts where user_id = $1`, [U_BUYER]), before);
  assert.equal(await count(db, `select count(*) from public.reports where user_id = $1`, [U_BUYER]), 2);
  await db.close();
});

test('011：退款只撤销对应命盘，其他已购命盘保持可读', async () => {
  const { db, buyerA, buyerB } = await boot();
  const orderA = await seedOrder(db, { userId: U_BUYER, chartId: buyerA.chart, reportId: buyerA.report });
  const orderB = await seedOrder(db, { userId: U_BUYER, chartId: buyerB.chart, reportId: buyerB.report });
  await fulfill(db, orderA, 'pay_A');
  await fulfill(db, orderB, 'pay_B');
  await createFull(db, { userId: U_BUYER, key: `upgrade-${buyerA.report}`, targetReportId: buyerA.report });
  await createFull(db, { userId: U_BUYER, key: `upgrade-${buyerB.report}`, targetReportId: buyerB.report });

  assert.equal(await refund(db, 'pay_A'), 'refunded');
  assert.equal(await refund(db, 'pay_A'), 'already_refunded', '重复退款幂等');

  assert.equal(await chartView(db, U_BUYER, buyerA.report), null, '退款命盘的报告应被关闭');
  const b = await chartView(db, U_BUYER, buyerB.report);
  assert.equal(b?.full, true, '另一张已购命盘不应被连带锁定');

  await asAdmin(db);
  const rows = await db.query<{ chart_id: string; revoked: boolean }>(
    `select chart_id, (revoked_at is not null) as revoked from public.chart_entitlements order by chart_id`,
  );
  const revoked = rows.rows.filter((r) => r.revoked);
  assert.equal(revoked.length, 1);
  assert.equal(revoked[0].chart_id, buyerA.chart);
  await db.close();
});

test('011：同一张命盘重新购买后恢复可读', async () => {
  const { db, buyerA } = await boot();
  const first = await seedOrder(db, { userId: U_BUYER, chartId: buyerA.chart, reportId: buyerA.report });
  await fulfill(db, first, 'pay_A1');
  await createFull(db, { userId: U_BUYER, key: `upgrade-${buyerA.report}`, targetReportId: buyerA.report });
  await refund(db, 'pay_A1');
  assert.equal(await chartView(db, U_BUYER, buyerA.report), null);

  const second = await seedOrder(db, { userId: U_BUYER, chartId: buyerA.chart, reportId: buyerA.report });
  assert.equal(await fulfill(db, second, 'pay_A2'), 'paid');
  const a = await chartView(db, U_BUYER, buyerA.report);
  assert.equal(a?.full, true);
  assert.equal(a?.reportType, 'full');
  await db.close();
});

test('011：先付款后建盘 → 生成时绑定一张命盘，退款仍能定位到它', async () => {
  const { db } = await boot();
  const order = await seedOrder(db, { userId: U_SAMPLE, chartId: null });
  await fulfill(db, order, 'pay_sample');

  await asAdmin(db);
  assert.equal(
    await count(db, `select count(*) from public.chart_entitlements where user_id = $1 and chart_id is null and revoked_at is null`, [U_SAMPLE]),
    1,
    '未绑定的购买应留下一条可用权益',
  );

  const reportId = await createFull(db, { userId: U_SAMPLE, key: 'sample-generate-001' });
  await asAdmin(db);
  const bound = await db.query<{ chart_id: string | null; order_id: string | null }>(
    `select chart_id, order_id from public.chart_entitlements where user_id = $1`,
    [U_SAMPLE],
  );
  assert.equal(bound.rows.length, 1, '绑定后不应再留下未绑定权益');
  assert.ok(bound.rows[0].chart_id, '权益应绑定到新建的命盘');
  assert.equal(bound.rows[0].order_id, order, '绑定后仍能顺着订单找到命盘');

  // 第二个人：没有新的购买，必须再付一次。
  await assert.rejects(
    () => createFull(db, { userId: U_SAMPLE, key: 'sample-generate-002' }),
    /PAYMENT_REQUIRED/,
  );

  // 同一命盘的权益在退款后收回，且只锁这一份报告。
  assert.equal(await refund(db, 'pay_sample'), 'refunded');
  assert.equal(await chartView(db, U_SAMPLE, reportId), null);
  await db.close();
});

test('011：Legacy 账户级额度可绑定一次，但不再解锁其他命盘的盘面', async () => {
  const { db, legacy } = await boot();
  await asAdmin(db);
  await db.query(
    `insert into public.user_entitlements (user_id, benefit_code, status) values ($1, 'full_report', 'available')`,
    [U_LEGACY],
  );

  // 关键回归：账户里有 available 额度，也不应把已有基础报告的盘面升级成完整盘。
  const before = await chartView(db, U_LEGACY, legacy.report);
  assert.equal(before?.full, false);

  const id = await createFull(db, { userId: U_LEGACY, key: 'legacy-generate-001' });
  await asAdmin(db);
  const ent = await db.query<{ status: string }>(
    `select status from public.user_entitlements where user_id = $1 and benefit_code = 'full_report'`,
    [U_LEGACY],
  );
  assert.equal(ent.rows[0].status, 'consumed', '老额度应被一次性消耗');
  const bound = await db.query<{ chart_id: string }>(
    `select chart_id from public.chart_entitlements where user_id = $1 and revoked_at is null`,
    [U_LEGACY],
  );
  assert.equal(bound.rows[0].chart_id, id ? (await chartOfReport(db, id)) : '', '权益应绑定到本次命盘');

  // 同一个人重复生成：命中幂等，不扣费。
  const again = await createFull(db, { userId: U_LEGACY, key: 'legacy-generate-001' });
  assert.equal(again, id);

  // 另一个人：没有可用额度，必须再买。
  await assert.rejects(
    () => createFull(db, { userId: U_LEGACY, key: 'legacy-generate-002' }),
    /PAYMENT_REQUIRED/,
  );
  await db.close();
});

async function chartOfReport(db: PGlite, reportId: string): Promise<string> {
  const res = await db.query<{ chart_id: string }>(`select chart_id from public.reports where id = $1`, [reportId]);
  return res.rows[0].chart_id;
}

test('011：跨账号读不到别人的命盘与报告', async () => {
  const { db, buyerA } = await boot();
  const order = await seedOrder(db, { userId: U_BUYER, chartId: buyerA.chart, reportId: buyerA.report });
  await fulfill(db, order, 'pay_A');

  assert.equal(await chartView(db, U_OTHER, buyerA.report), null);
  await asRole(db, 'authenticated', U_OTHER);
  const rows = await db.query(`select id from public.reports where id = $1`, [buyerA.report]);
  assert.equal(rows.rows.length, 0);
  const ents = await db.query(`select id from public.chart_entitlements`);
  assert.equal(ents.rows.length, 0, 'RLS 应隐藏他人的命盘权益');
  await db.close();
});

test('011 回滚脚本：可执行并恢复到账户级口径', async () => {
  const db = new PGlite();
  await db.exec(SUPABASE_STUBS);
  await db.exec(SCHEMA);
  for (const file of MIGRATIONS) await db.exec(readFileSync(`migrations/${file}`, 'utf8'));
  await db.exec(ROLLBACK);

  const table = await db.query<{ n: string }>(
    `select count(*) as n from information_schema.tables where table_name = 'chart_entitlements'`,
  );
  assert.equal(Number(table.rows[0].n), 0);
  const col = await db.query<{ n: string }>(
    `select count(*) as n from information_schema.columns where table_name = 'orders' and column_name = 'chart_id'`,
  );
  assert.equal(Number(col.rows[0].n), 0);

  // 旧签名（17 参数）恢复，且 authenticated 重新可执行。
  const fn = await db.query<{ n: string }>(
    `select count(*) as n from pg_proc where proname = 'create_full_report' and pronargs = 17`,
  );
  assert.equal(Number(fn.rows[0].n), 1);
  await db.close();
});

test('商家承担换汇费：韩元测试回调金额通过后仅解锁已购买的命盘', async () => {
  const { db, buyerA, buyerB } = await boot();
  try {
    const orderId = await seedOrder(db, { userId: U_BUYER, chartId: buyerA.chart, reportId: buyerA.report });
    const order = { id: orderId, userId: U_BUYER, currency: 'USD', productCode: 'full_report', productId: 'pdt_fx_test', expectedCents: 999 };
    const callback = {
      currency: 'KRW', total_amount: 14775, tax: 1343, settlement_currency: 'USD',
      settlement_amount: 1057, settlement_tax: 96, discount_id: null, discounts: null,
      metadata: { fx_fee_policy: FX_FEE_POLICY, order_id: orderId, user_id: U_BUYER, product_code: 'full_report' },
      product_cart: [{ product_id: 'pdt_fx_test', quantity: 1, addons: [] }],
    };
    assert.equal(matchesDodoAmount(callback, order, 1057, 96), true);
    assert.equal(await fulfill(db, orderId, 'pay_fx_krw_sandbox_fixture', 0.96), 'paid');
    assert.equal((await chartView(db, U_BUYER, buyerA.report))?.full, true);
    assert.equal((await chartView(db, U_BUYER, buyerB.report))?.full, false);
  } finally {
    await db.close();
  }
});

test('bound EUR checkout: atomic order quote, one report grant, early refund and expired retry', async () => {
  const { db, buyerA, buyerB } = await boot();
  try {
    for (const migration of ['012_legacy_credit.sql', '014_dodo_realtime_quotes.sql']) {
      await db.exec(readFileSync('migrations/' + migration, 'utf8'));
    }
    const orderA = await seedOrder(db, { userId: U_BUYER, chartId: buyerA.chart, reportId: buyerA.report });
    const orderB = await seedOrder(db, { userId: U_BUYER, chartId: buyerB.chart, reportId: buyerB.report });
    for (const [order, suffix] of [[orderA, 'a'], [orderB, 'b']]) {
      await db.query(
        `update public.orders set checkout_session_id = $2, provider_order_id = $3, dodo_realtime_quote = $4::jsonb
          where id = $1`, [order, 'cks_test_' + suffix, 'pay_test_' + suffix, JSON.stringify({ chargeCurrency: 'EUR', chargeTotalMinor: 1115 })],
      );
    }

    // Refund arriving before the success event must block delivery.
    await refund(db, 'pay_test_b');
    await assert.rejects(() => fulfill(db, orderB, 'pay_test_b'), /ORDER_REFUNDED/);
    await asRole(db, 'service_role');
    const fulfillA = () => db.query<{ status: string }>(
      `select public.fulfill_checkout($1::uuid, 'pay_test_a', 9.99, 'EUR', 1.78) as status`, [orderA],
    );
    assert.equal((await fulfillA()).rows[0].status, 'paid');
    assert.equal((await fulfillA()).rows[0].status, 'already_paid');
    await asAdmin(db);
    assert.deepEqual((await db.query(`select chart_id from public.chart_entitlements where user_id = $1 and revoked_at is null`, [U_BUYER])).rows,
      [{ chart_id: buyerA.chart }]);
    await refund(db, 'pay_test_a');
    await asAdmin(db);
    assert.equal((await db.query(`select id from public.chart_entitlements where order_id = $1 and revoked_at is null`, [orderA])).rows.length, 0);

    const expired = await seedOrder(db, { userId: U_BUYER, chartId: buyerB.chart, reportId: buyerB.report });
    await assert.rejects(() => seedOrder(db, { userId: U_BUYER, chartId: buyerB.chart }), /orders_pending_chart_uidx/);
    await db.query(`update public.orders set status = 'expired' where id = $1`, [expired]);
    const retry = await seedOrder(db, { userId: U_BUYER, chartId: buyerB.chart, reportId: buyerB.report });
    assert.notEqual(expired, retry);
  } finally {
    await db.close();
  }
});
