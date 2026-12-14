# Cloudflare 缓存规则（生产环境）

> 适用域名：`ziwei-insight.com`（Cloudflare Free 套餐，代理开启）
> 背景：Railway 单实例在试用额度紧张时出现 TTFB 抖动（静态文件曾达 12.6s，接口随请求递增 7s→23s），
> 通过边缘缓存把静态资源与公开页面从源站剥离，降低源站压力、稳定首屏。
> 相关排查见 2026-12 的获客与追踪报告。

## 一、规则总览

| 规则名 | Rule ID | 作用 |
| --- | --- | --- |
| `static-assets-1y` | `d1c5c311070d4220989a44b1f9a2ece1` | 静态资源边缘缓存 1 年 |
| `html-edge-60s` | `f74cbbae6a1643089ad77c6dbc31aa81` | 公开 HTML 边缘缓存 60 秒 |

Ruleset（phase `http_request_cache_settings`）：`78d2d4ac11644ecba11a891c32631027`

## 二、规则定义

### 1. static-assets-1y

表达式：

```
(starts_with(http.request.uri.path, "/_next/static/")) or
(http.request.uri.path eq "/icon.svg") or
(http.request.uri.path eq "/favicon.ico") or
(starts_with(http.request.uri.path, "/images/")) or
(starts_with(http.request.uri.path, "/fonts/"))
```

动作参数：

- Cache eligibility：Eligible for cache
- Edge TTL：override origin，`31536000`（1 年）
- Browser TTL：override origin，`31536000`（1 年）

理由：`/_next/static` 文件名带内容哈希，可长期缓存；`/images`、`/fonts` 为静态素材。

### 2. html-edge-60s

表达式：

```
(http.request.method eq "GET") and
(not starts_with(http.request.uri.path, "/api/")) and
(not starts_with(http.request.uri.path, "/account")) and
(not starts_with(http.request.uri.path, "/report")) and
(not starts_with(http.request.uri.path, "/payment")) and
(not starts_with(http.request.uri.path, "/auth")) and
(not starts_with(http.request.uri.path, "/synastry/new")) and
(not starts_with(http.request.uri.path, "/s/")) and
(not http.cookie contains "sb-")
```

动作参数：

- Cache eligibility：Eligible for cache
- Edge TTL：ignore cache-control，`60` 秒
- Browser TTL：respect origin（不覆盖，避免用户看到旧页面）

**`not http.cookie contains "sb-"` 是安全红线**：Supabase 登录态 Cookie 以 `sb-` 开头，
带登录态的请求必须绕过缓存，否则会把「已登录用户的首页」缓存给匿名访客。

## 三、验收方法

```bash
# 首页：第二次请求应为 HIT
curl -s -o /dev/null -D - https://ziwei-insight.com/ | grep -i cf-cache-status

# 静态资源：第二次请求应为 HIT
curl -s -o /dev/null -D - https://ziwei-insight.com/icon.svg | grep -i cf-cache-status

# 登录态：必须为 DYNAMIC（不缓存）
curl -s -o /dev/null -D - -H "Cookie: sb-x-auth-token=abc" https://ziwei-insight.com/ \
  | grep -i cf-cache-status

# 账户页：必须为 DYNAMIC
curl -s -o /dev/null -D - https://ziwei-insight.com/account | grep -i cf-cache-status
```

2026-12 实测结果：首页 `HIT`（age 19）、`/icon.svg` `HIT`、带 `sb-` Cookie 的首页 `DYNAMIC`、`/account` `DYNAMIC`。

## 四、API Token

| 项 | 值 |
| --- | --- |
| 名称 | `ziwei-cache-rules` |
| 权限 | `Zone → Cache Rules → Edit`；`Zone → Zone → Read` |
| 范围 | 仅 `ziwei-insight.com` |
| 有效期 | 无过期（建议定期轮换） |

Token 不写入仓库、不写入任何配置文件。重建环境时在
**My Profile → API Tokens → Create Custom Token** 按上表权限重新创建。

## 五、重建步骤（新环境/规则丢失时）

```bash
ZONE_ID=<zone_id>
TOKEN=<api_token>

curl -X PUT "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/rulesets/phases/http_request_cache_settings/entrypoint" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "rules": [
      {
        "action": "set_cache_settings",
        "description": "static-assets-1y",
        "enabled": true,
        "expression": "(starts_with(http.request.uri.path, \"/_next/static/\")) or (http.request.uri.path eq \"/icon.svg\") or (http.request.uri.path eq \"/favicon.ico\") or (starts_with(http.request.uri.path, \"/images/\")) or (starts_with(http.request.uri.path, \"/fonts/\"))",
        "action_parameters": {
          "cache": true,
          "edge_ttl": { "mode": "override_origin", "default": 31536000 },
          "browser_ttl": { "mode": "override_origin", "default": 31536000 }
        }
      },
      {
        "action": "set_cache_settings",
        "description": "html-edge-60s",
        "enabled": true,
        "expression": "(http.request.method eq \"GET\") and (not starts_with(http.request.uri.path, \"/api/\")) and (not starts_with(http.request.uri.path, \"/account\")) and (not starts_with(http.request.uri.path, \"/report\")) and (not starts_with(http.request.uri.path, \"/payment\")) and (not starts_with(http.request.uri.path, \"/auth\")) and (not starts_with(http.request.uri.path, \"/synastry/new\")) and (not starts_with(http.request.uri.path, \"/s/\")) and (not http.cookie contains \"sb-\")",
        "action_parameters": {
          "cache": true,
          "edge_ttl": { "mode": "override_origin", "default": 60 },
          "browser_ttl": { "mode": "respect_origin" }
        }
      }
    ]
  }'
```

规则顺序有意义：静态资源先匹配，避免被 HTML 规则先吞掉（当前两者路径不重叠，但新增规则时需保持“更具体在前”）。

## 六、注意事项

1. **部署后最多 60 秒旧页面**：Cloudflare 不随部署自动清缓存。需要立即生效时手动 Purge，或等 60 秒。
2. **`/api/*` 永不缓存**：排盘、支付、认证接口都是动态的，已在表达式里排除。
3. **新增需要登录的页面时，必须同步加入排除列表**：例如后续若增加 `/settings`，需要在 `html-edge-60s` 表达式里补 `not starts_with(http.request.uri.path, "/settings")`。
4. **中国大陆 TTFB 仍约 1.1 秒**：这是到 Cloudflare 边缘的网络路径问题，与是否命中缓存无关；缓存解决的是源站压力。
5. **源站仍有限流风险**：未缓存的动态路径（报告页、接口）直连 Railway，额度耗尽时这些路径会先出问题。

## 七、与监控的关系

`scripts/monitor.mjs` 每周体检包含站点健康检查。规则上线后，观察两个指标：

- 首页与静态资源的 TTFB 是否稳定；
- `ERR fetch failed` 是否消失（此前首页探活偶发失败，属源站抖动）。

若 TTFB 仍出现 30s 级尖峰且缓存命中正常，说明是动态路径问题，需要单独排查 Railway 实例资源。