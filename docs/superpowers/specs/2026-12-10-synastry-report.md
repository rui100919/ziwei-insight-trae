# 合盘报告（Synastry Report）产品规格

- 状态：**待审核**（本文件不含代码改动）
- 定价：**$14.99 一次性购买**，解锁一对合盘报告
- 语言：**沿用现有 `Lang` 全量**，实际是 7 种：`zh / en / es / fr / de / ja / ko`（比规划时说的六种多一个韩语，代码里已支持，按全量做）
- 目标：在现有付费漏斗上增加第二条收入线，不新增流量入口依赖
- 不在本期范围：订阅制、GitHub 同步、人工解读、双人聊天/分享裂变、阶段 3 的 Worktree 相关工作

---

## 1. 产品定义

用户在 `/synastry/new` 输入**两个人的出生信息**（不是上传已有报告），系统重算两张本命盘，输出五维匹配评分与相处解读。

| 项 | 规定 |
|---|---|
| 输入 | A、B 各一组：出生日期、时间（可未知）、出生地、时区、经度、性别 |
| 免费部分 | 总分区间 + 1 个维度摘要 + 2 条相处提示 |
| 付费部分 | 五维雷达、逐维解释、冲突场景、相处建议、双方十二宫对照 |
| 生成方式 | 规则层算分（确定性）+ 模型写解读（只许复述事实） |
| 交付 | 报告落库，`/report/synastry/[id]` 可读，支持七语言 |
| 售后 | 同一对人生成不重复扣权益；退款按现有 refund 流程回收 |

**流程**

```text
/synastry/new（输入两人信息）
  → POST /api/synastry/preview（免登录可用，限流，不写库）
  → 展示总分区间 + 1 维摘要 + 付费 CTA
  → 登录 → POST /api/dodo/checkout { productId: 'synastry_report' }
  → Dodo 支付 → Webhook 发 synastry_report 权益
  → POST /api/synastry/full（校验权益 → 规则算分 → 模型写解读 → RPC 落库）
  → /report/synastry/[id]
```

---

## 2. 免费 / 付费切分（不得泄露付费章节）

| 内容 | 免费 | 付费 |
|---|---|---|
| 总分区间与一句话结论 | ✅ | ✅ |
| 五维雷达图 | 仅显示 1 维 | ✅ 全部 5 维 |
| 逐维解释文字 | ✖ | ✅ |
| 冲突场景（3 个具体情境） | ✖ | ✅ |
| 相处建议（5 条可执行） | 2 条 | ✅ 全部 |
| 双方十二宫对照表 | 仅宫名 | ✅ 含主星与四化 |
| 免责声明 | ✅ | ✅ |

硬约束：预览接口**不能**把完整解读放进响应体再前端裁剪；付费内容只在 `/api/synastry/full` 且权益校验通过后返回。

---

## 3. 五维计分规则

### 3.1 权重

| 维度 | 权重 | 取值依据 |
|---|---|---|
| D1 命宫契合 | 25% | 双宫联参 |
| D2 夫妻宫互参 | 30% | 倪师体系核心，权重最高 |
| D3 福德宫（情绪与长期性） | 20% | “夫妻宫好、福德宫烂，也会散” |
| D4 地支关系 | 10% | 六合/三合/相冲 |
| D5 四化飞化互参 | 15% | 双向飞化，差异化能力 |

总分 = `round(Σ Di × weight)`，0–100。

### 3.2 D1 命宫契合（25%）

比较两盘命宫主星集合（`Palace.isMingGong`）：

| 情形 | 分值 |
|---|---|
| 主星集合完全相同 | 90 |
| 存在同星（交集非空） | 80 |
| 主星属同一三方四正组（如紫府武相 / 杀破狼 / 机月同梁） | 72 |
| 一方空宫，借星后与对方同组 | 66 |
| 无交集且不同组 | 55 |
| 双方均为杀破狼且无吉星 | 48（附“双强相争”说明） |

### 3.3 D2 夫妻宫互参（30%）

取 A 的夫妻宫主星与 B 的命宫主星、B 的夫妻宫主星与 A 的命宫主星：

| 情形 | 分值 |
|---|---|
| 双向对应（A 夫妻宫 = B 命宫，且 B 夫妻宫 = A 命宫） | 95 |
| 单向对应 | 82 |
| 一方夫妻宫主星落在对方三方四正 | 74 |
| 无对应，但双方夫妻宫均无煞 | 62 |
| 一方夫妻宫见煞（擎羊/陀罗/火铃/空劫） | 52 |
| 双方夫妻宫皆见煞 | 42 |
| 任一方夫妻宫主星化忌 | 再 −8（最低 30） |

### 3.4 D3 福德宫（20%）

比较双方福德宫主星与四化状态：

| 情形 | 分值 |
|---|---|
| 同星或同组，且双方均无化忌 | 88 |
| 同组，一方化忌 | 72 |
| 不同组，双方无煞忌 | 68 |
| 不同组，且一方见煞 | 58 |
| 双方福德宫皆有煞或化忌 | 45 |

### 3.5 D4 地支关系（10%）

用双方命宫 `branch`（0–11）：

| 关系 | 分值 |
|---|---|
| 六合 | 88 |
| 三合 | 82 |
| 同支 | 75 |
| 无关系 | 66 |
| 相冲 | 50 |

### 3.6 D5 四化飞化互参（15%）

用 A 的四化星（`Star.siHua`）在 **B 的盘**中落宫，反向同理：

| 情形 | 增减 |
|---|---|
| A 化禄飞入 B 命宫 / 夫妻宫 | +12 |
| A 化科飞入 B 命宫 / 夫妻宫 | +8 |
| A 化权飞入 B 命宫 / 夫妻宫 | +6 |
| A 化忌飞入 B 夫妻宫 | −12 |
| A 化忌飞入 B 命宫 | −8 |
| 双方互化忌 | 额外 −6 |
| 基准分 | 70（上下限 20–95） |

### 3.7 分数区间文案

| 区间 | 定性 | 文案方向 |
|---|---|---|
| 85–100 | 结构互补 | 天然协同多，摩擦点集中在具体情境 |
| 70–84 | 整体顺畅 | 基调契合，需要交换节奏 |
| 55–69 | 需要磨合 | 差异明确，给出具体相处机制 |
| 40–54 | 差异较大 | 说明冲突来源与可执行的缓解方式 |
| 0–39 | 结构张力强 | 只描述结构与建议，**不做关系判决** |

**禁止**：出现“注定”“必离”“克夫/克妻”“生离死别”等断言。原 `lib/ziwei/heming-knowledge.ts` 的断语不得进入文案，只借方法论。

---

## 4. 接口契约

### 4.1 `POST /api/synastry/preview`

```json
{
  "lang": "en",
  "a": { "birthDate": "1990-05-17", "birthTime": "14:30", "timeKnown": true,
         "birthPlace": "Kuala Lumpur", "timezone": "Asia/Kuala_Lumpur",
         "longitude": 101.69, "gender": "female" },
  "b": { "...": "同上结构" }
}
```

响应（免费层，无敏感信息）：

```json
{
  "anonymous": true,
  "scores": { "overall": 78, "band": "good", "oneDimension": { "key": "D2", "score": 82 } },
  "highlights": ["...", "..."],
  "paywall": true
}
```

- 限流：匿名 3 次/10 分钟/IP；登录 10 次/10 分钟/用户
- 不写数据库；`timeKnown=false` 时 D2/D3 标注“部分维度参考”

### 4.2 `POST /api/synastry/full`

请求体同上 + `{ "idempotencyKey": "...", "pairLabel": "..." }`

响应：`{ "reportId": "uuid", "cached": false }`

- 要求登录；校验 `user_entitlements.benefit_code = 'synastry_report'`
- 同一对出生数据 + 同一语言命中缓存直接返回，不重复扣权益
- 未付费返回 `402 PAYMENT_REQUIRED`

### 4.3 `GET /api/report/synastry/[id]`

仅报告所有者可读；返回完整内容；非所有者 `404`（不暴露存在性）。

---

## 5. 数据模型与迁移

现有结构复用：`orders`、`user_entitlements`、`reports` 的 RLS 模式。

### 5.1 `orders` 增加商品标识（兼容存量）

```sql
alter table public.orders
  add column if not exists product_code text not null default 'full_report';

alter table public.orders
  add constraint orders_product_code_check
  check (product_code in ('full_report', 'synastry_report'));
```

存量订单自动落为 `full_report`，不影响历史核验。

### 5.2 新表

```sql
create table if not exists public.synastry_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pair_label text,
  language text not null,
  input_a jsonb not null,
  input_b jsonb not null,
  scores jsonb not null,
  content jsonb not null,
  engine_version text,
  rule_version text,
  created_at timestamptz not null default now(),
  unique (user_id, language, input_a, input_b)
);

alter table public.synastry_reports enable row level security;

create policy synastry_reports_select_own on public.synastry_reports
  for select using (auth.uid() = user_id);
```

写入走 RPC，不开放 insert 策略：

```sql
create or replace function public.create_synastry_report(
  p_pair_label text, p_language text,
  p_input_a jsonb, p_input_b jsonb,
  p_scores jsonb, p_content jsonb
) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if auth.uid() is null then raise exception 'NEED_LOGIN'; end if;

  if not exists (
    select 1 from public.user_entitlements
    where user_id = auth.uid()
      and benefit_code = 'synastry_report'
      and status in ('available','consumed')
  ) then raise exception 'PAYMENT_REQUIRED'; end if;

  insert into public.synastry_reports (user_id, pair_label, language, input_a, input_b, scores, content)
  values (auth.uid(), p_pair_label, p_language, p_input_a, p_input_b, p_scores, p_content)
  on conflict (user_id, language, input_a, input_b) do update set pair_label = excluded.pair_label
  returning id into v_id;

  update public.user_entitlements
     set status = 'consumed'
   where user_id = auth.uid() and benefit_code = 'synastry_report' and status = 'available';

  return v_id;
end $$;

revoke all on function public.create_synastry_report(text,text,jsonb,jsonb,jsonb,jsonb) from public, anon;
grant execute on function public.create_synastry_report(text,text,jsonb,jsonb,jsonb,jsonb) to authenticated;
```

> 迁移按项目既有做法在 Supabase SQL Editor 手动执行，**不运行 `supabase db push`**。

---

## 6. 支付接入（最高风险环节）

| 改动 | 内容 |
|---|---|
| Dodo 后台 | 新建 $14.99 一次性产品，拿到 `product_id` |
| 环境变量 | 新增 `DODO_PAYMENTS_SYNASTRY_PRODUCT_ID` |
| `lib/dodo.ts` | 新增 `SYNASTRY_AMOUNT = 14.99`；`createDodoCheckout` 按 `productCode` 取对应 product_id |
| `/api/dodo/checkout` | 接受 `productId: 'synastry_report'`，订单写入 `product_code` 与 14.99 |
| `fulfillDodoPayment` | **按订单 `product_code` 决定发放哪种权益**（现状是硬编码 `full_report`，必须改，否则 $14.99 订单会发错权益） |
| 退款 | `revokeDodoRefund` 按 `product_code` 回收对应权益 |
| 兜底 | 未知 `product_code` 一律拒绝发货并记 `DodoValidationError` |

**不允许**用金额推断商品类型（历史 9.90 与现价 9.99 已并存，金额判断会误发）。

---

## 7. 页面与 i18n

| 路由 | 用途 | 索引 |
|---|---|---|
| `/synastry` | 落地页：合盘是什么、样例、CTA | ✅ 进 sitemap |
| `/synastry/new` | 双人输入表单 | ✅ 进 sitemap（有独立标题/描述） |
| `/report/synastry/[id]` | 报告页 | noindex |

新增 i18n key（七语言各一份，命名沿用现有 camelCase）：

```text
synTitle            synSubtitle        synInputA          synInputB
synAddSecondPerson  synTimeUnknown     synPrivacyNote     synPreviewCta
synScoreBand        synDim1..5         synHighlights      synConflict1..3
synAdvice1..5       synCompareTable    synDisclaimer      synPayCta
```

文案要求：只说结构，不做预测；每条建议必须是可执行动作（如“争执时先约定 20 分钟冷静期”），不写“多包容”这类空话。

---

## 8. 开发任务与顺序

| # | 任务 | 预估 |
|---|---|---|
| 1 | 规则层：星曜配对矩阵、地支关系表、四化落宫映射 | 中 |
| 2 | `lib/synastry/scoring.ts`：五维计分 + 区间映射 + 一致性保证 | 中 |
| 3 | 事实压缩：复用 `chartFacts`，生成双盘结构化事实 | 小 |
| 4 | 文案层：基于事实生成解读，复用“只用事实”指令模板 | 中 |
| 5 | 预览/完整接口 + 限流 + 缓存 | 中 |
| 6 | 数据库迁移 + RPC + RLS（手动执行） | 小 |
| 7 | 支付：新 SKU、webhook 权益映射、退款回收 | **大（高风险）** |
| 8 | 三个页面 + 七语言文案 | 大 |
| 9 | sitemap、canonical、metadata | 小 |
| 10 | 测试与回归 | 中 |

依赖顺序：1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10。第 7 项必须先于第 8 项验收，否则页面上了但付不了款。

---

## 9. 测试用例

**规则层**
1. 同一对数据生成 10 次，分数与区间完全一致
2. A/B 交换顺序，总分差 ≤ 5
3. 主星矩阵覆盖 14×14 全部组合，无 undefined
4. 地支 78 种组合全覆盖，无越界
5. 四化落宫映射覆盖 14 主星 × 12 宫

**边界**
6. B 时辰未知：不报错，D2/D3 标注参考
7. 跨时区、闰月、早子时/晚子时
8. 同性伴侣：不出现性别假设文案
9. 同一人输入两次（自合盘）：允许，分数合理
10. 非法语言 → 400 `INVALID_LANGUAGE`

**权益与支付**
11. 未付费调用 `/api/synastry/full` → 402
12. 已付费生成 → 扣权益一次；重复生成 → 返回缓存，不重复扣
13. $9.99 订单 → 只发 `full_report`，不发合盘权益
14. $14.99 订单 → 只发 `synastry_report`
15. Webhook 重复投递 → 幂等，不重复发放
16. 退款 → 回收对应权益，报告保留但不可再生
17. 伪造 `product_code` 调 checkout → 400

**内容与合规**
18. 预览响应不含完整解读字段
19. 全文无“注定/必离/克夫/死别”等断言
20. 七语言均可生成，德语/法语长词不溢出
21. 非所有者访问报告 → 404

---

## 10. 风险

| # | 风险 | 对策 |
|---|---|---|
| R1 | Webhook 发错权益 | 按 `product_code` 映射，未知值拒绝发货，用例 13/14 覆盖 |
| R2 | 新增 SKU 触发 Dodo 重新审核 | **先确认账户审核状态**；审核期内不要在线上改价或改文案 |
| R3 | 断语引发投诉/退款 | 复用前先重写措辞白名单，用例 19 强制校验 |
| R4 | 单一分数被截图传播 | 只展示区间 + 分维雷达，不出“判决式”总分 |
| R5 | 对方生辰隐私 | 不设同意勾选、不加额外提示（产品决定）；对方资料只在本次生成中使用，不落库，账户内可删除 |
| R6 | 权益被客户端绕过 | 计分与解读全部服务端；RPC 再校验一次权益 |
| R7 | 缓存误命中 | 缓存键含双方出生数据 + 语言 + 规则版本 |

---

## 11. 验收标准

1. 免费预览可用且不泄露付费内容。
2. $14.99 支付成功后 5 分钟内权益到账，报告可读。
3. 同一对人生成两次只扣一次权益。
4. $9.99 与 $14.99 两种订单互不串发权益。
5. 退款后权益回收到正确商品。
6. 七语言全部可生成，文案无预言式断言。
7. 报告页禁止被搜索引擎索引；`/synastry`、`/synastry/new` 已进 sitemap。
8. 现有单盘报告全链路回归通过（支付、额度、报告读取）。
9. 无新增 HTTP 监听、无常驻进程、未改排盘算法。